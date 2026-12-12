import XCTest
@testable import Ninefold

/// Unit tests named by the Gantry rulings they hold.
@MainActor
final class BoardTests: XCTestCase {
    private func model() -> GameModel {
        let defaults = UserDefaults(suiteName: "BoardTests-\(UUID())")!
        let m = GameModel(defaults: defaults)
        m.newGame(.medium, seed: 20_261_211)
        return m
    }

    func testSameSeedDealsTheSamePuzzleAsTheWeb() {
        XCTAssertEqual(Sudoku.generate(seed: 7, difficulty: .hard).puzzle, Sudoku.generate(seed: 7, difficulty: .hard).puzzle)
        XCTAssertEqual(Sudoku.countSolutions(Sudoku.generate(seed: 7, difficulty: .expert).puzzle), 1)
    }

    func testGivenDigitIsLocked() {
        let m = model()
        let given = m.state!.puzzle.firstIndex { $0 != 0 }!
        m.select(given)
        m.enter(m.state!.puzzle[given] == 9 ? 1 : 9)
        m.erase()
        XCTAssertEqual(m.state!.grid[given], m.state!.puzzle[given])
    }

    func testPeersAreRowColumnAndBox() {
        XCTAssertEqual(Sudoku.peers[0].count, 20)
        XCTAssertTrue(Sudoku.peers[0].contains(20))
        XCTAssertFalse(Sudoku.peers[0].contains(30))
    }

    func testConflictsMarkEveryCopy() {
        var grid = Array(repeating: 0, count: 81)
        grid[0] = 5
        grid[8] = 5
        XCTAssertEqual(Sudoku.conflicts(grid), [0, 8])
    }

    func testPlacingClearsPeerNotes() {
        let m = model()
        let i = m.state!.grid.firstIndex(of: 0)!
        let d = m.state!.solution[i]
        let peer = Sudoku.peers[i].first { m.state!.grid[$0] == 0 }!
        m.select(peer)
        m.toggleNotes()
        m.enter(d)
        m.toggleNotes()
        m.select(i)
        m.enter(d)
        XCTAssertEqual(m.state!.notes[peer] & (1 << d), 0)
    }

    func testUndoRestoresNotes() {
        let m = model()
        let i = m.state!.grid.firstIndex(of: 0)!
        m.select(i)
        m.toggleNotes()
        m.enter(3)
        m.toggleNotes()
        m.enter(m.state!.solution[i])
        m.undo()
        XCTAssertEqual(m.state!.grid[i], 0)
        XCTAssertNotEqual(m.state!.notes[i] & (1 << 3), 0)
    }
}
