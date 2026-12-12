import Foundation
import SwiftUI

struct Settings: Codable, Equatable {
    enum Appearance: String, Codable, CaseIterable { case auto, light, dark }
    var appearance: Appearance = .auto
    var density: String = DesignTokens.Density.standard.rawValue
    var highlightPeers = true
    var showConflicts = true
    var autoClearNotes = true
    var showTimer = true
    var haptics = true
}

struct LevelStats: Codable, Equatable {
    var played = 0
    var solved = 0
    var best: Int?
    var streak = 0
}

struct GameState: Codable, Equatable {
    var seed: UInt32
    var difficulty: Difficulty
    var daily: Bool
    var puzzle: [Int]
    var solution: [Int]
    var grid: [Int]
    var notes: [Int]
    var selected: Int
    var notesMode = false
    var history: [Move] = []
    var mistakes = 0
    var hints = 0
    var elapsed = 0
    var paused = false
    var solved = false
    var hintCell = -1
    var newBest = false

    struct Move: Codable, Equatable {
        var cell: Int
        var digit: Int
        var notes: [Int]
    }
}

/// The game in play, the player's settings and their statistics, kept in
/// UserDefaults so a game survives the app closing.
@MainActor
final class GameModel: ObservableObject {
    @Published private(set) var state: GameState?
    @Published var settings: Settings { didSet { save(settings, "settings") } }
    @Published private(set) var stats: [Difficulty: LevelStats]
    @Published private(set) var flash: Set<Int> = []
    private var clock: Timer?
    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        settings = Self.load(Settings.self, "settings", defaults) ?? Settings()
        stats = Self.load([Difficulty: LevelStats].self, "stats", defaults) ?? [:]
        state = Self.load(GameState.self, "game", defaults)
    }

    var tokens: DesignTokens { DesignTokens(density: DesignTokens.Density(rawValue: settings.density) ?? .standard) }
    var savedGame: GameState? { state.flatMap { $0.solved ? nil : $0 } }

    func newGame(_ difficulty: Difficulty, seed: UInt32 = .random(in: 0..<UInt32.max), daily: Bool = false) {
        // Replacing an unfinished puzzle ends that difficulty's streak.
        if let abandoned = savedGame { stats[abandoned.difficulty]?.streak = 0 }
        let (puzzle, solution) = Sudoku.generate(seed: seed, difficulty: difficulty)
        state = GameState(seed: seed, difficulty: difficulty, daily: daily, puzzle: puzzle, solution: solution,
                          grid: puzzle, notes: Array(repeating: 0, count: 81), selected: puzzle.firstIndex(of: 0) ?? 0)
        stats[difficulty, default: LevelStats()].played += 1
        save(stats, "stats")
        persist()
    }

    static func dailySeed(_ date: Date = .now) -> UInt32 {
        var h: UInt32 = 2_166_136_261
        for ch in ISO8601DateFormatter.string(from: date, timeZone: .gmt, formatOptions: [.withFullDate]).utf8 {
            h = (h ^ UInt32(ch)) &* 16_777_619
        }
        return h
    }

    func isGiven(_ i: Int) -> Bool { state?.puzzle[i] != 0 }

    func select(_ i: Int) {
        guard state != nil, (0..<81).contains(i) else { return }
        state?.selected = i
        state?.hintCell = -1
    }

    func toggleNotes() { state?.notesMode.toggle() }

    func enter(_ d: Int) {
        guard var s = state, !s.solved, !s.paused, !isGiven(s.selected) else { return }
        let i = s.selected
        if s.notesMode && s.grid[i] == 0 {
            s.history.append(.init(cell: i, digit: s.grid[i], notes: s.notes))
            s.notes[i] ^= 1 << d
            state = s
            persist()
            return
        }
        guard s.grid[i] != d else { return }
        s.history.append(.init(cell: i, digit: s.grid[i], notes: s.notes))
        s.grid[i] = d
        s.notes[i] = 0
        if settings.autoClearNotes { for p in Sudoku.peers[i] { s.notes[p] &= ~(1 << d) } }
        if d != s.solution[i] { s.mistakes += 1 }
        flash = Set(Sudoku.completedUnits(s.grid).filter { $0.contains(i) }.flatMap { $0 })
        if s.grid == s.solution { finish(&s) }
        state = s
        persist()
    }

    func erase() {
        guard var s = state, !s.solved, !s.paused, !isGiven(s.selected), s.grid[s.selected] != 0 || s.notes[s.selected] != 0 else { return }
        s.history.append(.init(cell: s.selected, digit: s.grid[s.selected], notes: s.notes))
        s.grid[s.selected] = 0
        s.notes[s.selected] = 0
        state = s
        persist()
    }

    func undo() {
        guard var s = state, !s.solved, !s.paused, let last = s.history.popLast() else { return }
        s.grid[last.cell] = last.digit
        s.notes = last.notes
        s.selected = last.cell
        state = s
        flash = []
        persist()
    }

    /// Fills the selected cell if it is empty or wrong, otherwise the empty
    /// cell with the fewest candidates, and points at it.
    func hint() {
        guard let s = state, !s.solved else { return }
        var target = s.selected
        if isGiven(target) || s.grid[target] == s.solution[target] {
            target = (0..<81).filter { s.grid[$0] == 0 }
                .min { a, b in candidates(a, s.grid) < candidates(b, s.grid) } ?? -1
        }
        guard target >= 0 else { return }
        state?.selected = target
        state?.notesMode = false
        state?.hints += 1
        enter(s.solution[target])
        state?.hintCell = target
    }

    private func candidates(_ i: Int, _ grid: [Int]) -> Int {
        (1...9).filter { Sudoku.canPlace(grid, i, $0) }.count
    }

    func setPaused(_ paused: Bool) {
        guard state?.solved == false else { return }
        state?.paused = paused
        persist()
    }

    func restart() {
        guard var s = state else { return }
        s.grid = s.puzzle
        s.notes = Array(repeating: 0, count: 81)
        s.history = []
        s.mistakes = 0
        s.hints = 0
        s.elapsed = 0
        s.paused = false
        state = s
        persist()
    }

    func remaining(_ d: Int) -> Int { 9 - (state?.grid.filter { $0 == d }.count ?? 0) }

    func startClock() {
        clock?.invalidate()
        clock = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            Task { @MainActor in
                guard let self, var s = self.state, !s.paused, !s.solved else { return }
                s.elapsed += 1
                self.state = s
                if s.elapsed % 5 == 0 { self.persist() }
            }
        }
    }

    func stopClock() { clock?.invalidate() }

    private func finish(_ s: inout GameState) {
        s.solved = true
        var level = stats[s.difficulty, default: LevelStats()]
        level.solved += 1
        level.streak += 1
        s.newBest = level.best.map { s.elapsed < $0 } ?? true
        if s.newBest { level.best = s.elapsed }
        stats[s.difficulty] = level
        save(stats, "stats")
    }

    private func persist() { save(state, "game") }

    private func save<T: Encodable>(_ value: T, _ key: String) {
        defaults.set(try? JSONEncoder().encode(value), forKey: "ninefold.\(key)")
    }

    private static func load<T: Decodable>(_ type: T.Type, _ key: String, _ defaults: UserDefaults) -> T? {
        defaults.data(forKey: "ninefold.\(key)").flatMap { try? JSONDecoder().decode(type, from: $0) }
    }
}

func formatTime(_ seconds: Int) -> String {
    String(format: "%d:%02d", seconds / 60, seconds % 60)
}
