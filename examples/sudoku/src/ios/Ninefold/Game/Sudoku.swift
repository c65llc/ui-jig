import Foundation

/// Ninefold's puzzle engine: the same seeded generator, solution counter and
/// rules as the web version (web/js/sudoku.js), so a seed deals the same
/// puzzle on every platform.
enum Difficulty: String, CaseIterable, Codable, Identifiable {
    case easy, medium, hard, expert
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
    var givens: Int {
        switch self {
        case .easy: 40
        case .medium: 32
        case .hard: 27
        case .expert: 24
        }
    }
}

/// mulberry32, as on the web: small, fast and identical everywhere.
struct SeededRandom {
    private var state: UInt32
    init(seed: UInt32) { state = seed }
    mutating func next() -> Double {
        state = state &+ 0x6D2B_79F5
        var t = state
        t = (t ^ (t >> 15)) &* (t | 1)
        t ^= t &+ ((t ^ (t >> 7)) &* (t | 61))
        return Double(t ^ (t >> 14)) / 4_294_967_296
    }
    mutating func shuffle<T>(_ list: inout [T]) {
        guard list.count > 1 else { return }
        for i in stride(from: list.count - 1, to: 0, by: -1) {
            let j = Int(next() * Double(i + 1))
            list.swapAt(i, j)
        }
    }
}

enum Sudoku {
    static func row(_ i: Int) -> Int { i / 9 }
    static func col(_ i: Int) -> Int { i % 9 }
    static func box(_ i: Int) -> Int { (i / 27) * 3 + (i % 9) / 3 }

    /// The 20 cells that share a row, column or box with each cell.
    static let peers: [[Int]] = (0..<81).map { i in
        (0..<81).filter { j in j != i && (row(j) == row(i) || col(j) == col(i) || box(j) == box(i)) }
    }

    /// The 27 rows, columns and boxes.
    static let units: [[Int]] =
        (0..<9).map { r in (0..<9).map { r * 9 + $0 } } +
        (0..<9).map { c in (0..<9).map { $0 * 9 + c } } +
        (0..<9).map { b in (0..<9).map { k in (b / 3 * 3 + k / 3) * 9 + (b % 3) * 3 + k % 3 } }

    static func canPlace(_ grid: [Int], _ i: Int, _ d: Int) -> Bool {
        peers[i].allSatisfy { grid[$0] != d }
    }

    /// Counts solutions, stopping at `limit`: two is enough to know a puzzle is not unique.
    static func countSolutions(_ start: [Int], limit: Int = 2) -> Int {
        var grid = start
        var count = 0
        func step() {
            var best = -1
            var bestOptions: [Int] = []
            for i in 0..<81 where grid[i] == 0 {
                let options = (1...9).filter { canPlace(grid, i, $0) }
                if options.isEmpty { return }
                if best == -1 || options.count < bestOptions.count {
                    best = i
                    bestOptions = options
                    if options.count == 1 { break }
                }
            }
            if best == -1 { count += 1; return }
            for d in bestOptions {
                grid[best] = d
                step()
                if count >= limit { break }
            }
            grid[best] = 0
        }
        step()
        return count
    }

    private static func fill(_ grid: inout [Int], _ rng: inout SeededRandom) -> Bool {
        guard let i = grid.firstIndex(of: 0) else { return true }
        var digits = Array(1...9)
        rng.shuffle(&digits)
        for d in digits where canPlace(grid, i, d) {
            grid[i] = d
            if fill(&grid, &rng) { return true }
        }
        grid[i] = 0
        return false
    }

    /// A puzzle with exactly one solution and, where it can, the difficulty's givens.
    static func generate(seed: UInt32, difficulty: Difficulty) -> (puzzle: [Int], solution: [Int]) {
        var rng = SeededRandom(seed: seed)
        var solution = Array(repeating: 0, count: 81)
        _ = fill(&solution, &rng)
        var puzzle = solution
        var givens = 81
        var pairs = Array(0..<41)
        rng.shuffle(&pairs)
        for i in pairs where givens > difficulty.givens {
            let mirror = 80 - i
            let keep = (puzzle[i], puzzle[mirror])
            puzzle[i] = 0
            puzzle[mirror] = 0
            if countSolutions(puzzle) != 1 {
                (puzzle[i], puzzle[mirror]) = keep
                continue
            }
            givens -= i == mirror ? 1 : 2
        }
        var singles = Array(0..<81)
        rng.shuffle(&singles)
        for i in singles where givens > difficulty.givens && puzzle[i] != 0 {
            let keep = puzzle[i]
            puzzle[i] = 0
            if countSolutions(puzzle) != 1 { puzzle[i] = keep } else { givens -= 1 }
        }
        return (puzzle, solution)
    }

    /// Every filled cell whose digit repeats in its row, column or box.
    static func conflicts(_ grid: [Int]) -> Set<Int> {
        Set((0..<81).filter { i in grid[i] != 0 && peers[i].contains { grid[$0] == grid[i] } })
    }

    static func completedUnits(_ grid: [Int]) -> [[Int]] {
        units.filter { unit in Set(unit.map { grid[$0] }.filter { $0 != 0 }).count == 9 }
    }
}
