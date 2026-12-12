package com.example.ninefold

import com.example.ninefold.game.Difficulty
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.game.Sudoku
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

/** Unit tests named by the Gantry rulings they hold. */
class GameTest {
    private fun model() = GameViewModel().apply { newGame(Difficulty.Medium, seed = 20261211) }
    private val GameViewModel.s get() = state!!

    @Test fun sameSeedDealsTheSamePuzzle() {
        assertArrayEquals(Sudoku.generate(7, Difficulty.Hard).first, Sudoku.generate(7, Difficulty.Hard).first)
        assertEquals(1, Sudoku.countSolutions(Sudoku.generate(7, Difficulty.Expert).first))
    }

    @Test fun givenDigitIsLocked() {
        val m = model()
        val given = m.s.puzzle.indexOfFirst { it != 0 }
        m.select(given)
        m.enter(if (m.s.puzzle[given] == 9) 1 else 9)
        m.erase()
        assertEquals(m.s.puzzle[given], m.s.grid[given])
    }

    @Test fun peersAreRowColumnAndBox() {
        assertEquals(20, Sudoku.peers[0].size)
        assert(20 in Sudoku.peers[0] && 30 !in Sudoku.peers[0])
    }

    @Test fun conflictsMarkEveryCopy() {
        val grid = IntArray(81).also { it[0] = 5; it[8] = 5 }
        assertEquals(setOf(0, 8), Sudoku.conflicts(grid))
    }

    @Test fun placingClearsPeerNotes() {
        val m = model()
        val i = m.s.grid.indexOf(0)
        val d = m.s.solution[i]
        val peer = Sudoku.peers[i].first { m.s.grid[it] == 0 }
        m.select(peer); m.toggleNotes(); m.enter(d); m.toggleNotes()
        m.select(i); m.enter(d)
        assertEquals(0, m.s.notes[peer] and (1 shl d))
    }

    @Test fun undoRestoresNotes() {
        val m = model()
        val i = m.s.grid.indexOf(0)
        m.select(i); m.toggleNotes(); m.enter(3); m.toggleNotes()
        m.enter(m.s.solution[i])
        m.undo()
        assertEquals(0, m.s.grid[i])
        assertNotEquals(0, m.s.notes[i] and (1 shl 3))
    }
}
