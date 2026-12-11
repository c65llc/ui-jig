package com.example.ninefold.game

/**
 * Ninefold's puzzle engine: the same seeded generator, solution counter and
 * rules as the web version (web/js/sudoku.js), so a seed deals the same
 * puzzle on every platform.
 */
enum class Difficulty(val label: String, val givens: Int) {
    Easy("Easy", 40), Medium("Medium", 32), Hard("Hard", 27), Expert("Expert", 24)
}

/** mulberry32, as on the web: small, fast and identical everywhere. */
class SeededRandom(seed: Int) {
    private var state = seed
    fun next(): Double {
        state += 0x6D2B79F5
        var t = state
        t = (t xor (t ushr 15)) * (t or 1)
        t = t xor (t + ((t xor (t ushr 7)) * (t or 61)))
        return (t xor (t ushr 14)).toUInt().toDouble() / 4294967296.0
    }
    fun <T> shuffle(list: MutableList<T>) {
        for (i in list.size - 1 downTo 1) {
            val j = (next() * (i + 1)).toInt()
            list[i] = list[j].also { list[j] = list[i] }
        }
    }
}

object Sudoku {
    fun row(i: Int) = i / 9
    fun col(i: Int) = i % 9
    fun box(i: Int) = (i / 27) * 3 + (i % 9) / 3

    /** The 20 cells that share a row, column or box with each cell. */
    val peers: List<List<Int>> = List(81) { i ->
        (0 until 81).filter { j -> j != i && (row(j) == row(i) || col(j) == col(i) || box(j) == box(i)) }
    }

    /** The 27 rows, columns and boxes. */
    val units: List<List<Int>> =
        List(9) { r -> List(9) { r * 9 + it } } +
            List(9) { c -> List(9) { it * 9 + c } } +
            List(9) { b -> List(9) { k -> (b / 3 * 3 + k / 3) * 9 + (b % 3) * 3 + k % 3 } }

    fun canPlace(grid: IntArray, i: Int, d: Int) = peers[i].none { grid[it] == d }

    /** Counts solutions, stopping at [limit]: two is enough to know a puzzle is not unique. */
    fun countSolutions(start: IntArray, limit: Int = 2): Int {
        val grid = start.copyOf()
        var count = 0
        fun step() {
            var best = -1
            var bestOptions = emptyList<Int>()
            for (i in 0 until 81) {
                if (grid[i] != 0) continue
                val options = (1..9).filter { canPlace(grid, i, it) }
                if (options.isEmpty()) return
                if (best == -1 || options.size < bestOptions.size) {
                    best = i
                    bestOptions = options
                    if (options.size == 1) break
                }
            }
            if (best == -1) { count++; return }
            for (d in bestOptions) {
                grid[best] = d
                step()
                if (count >= limit) break
            }
            grid[best] = 0
        }
        step()
        return count
    }

    private fun fill(grid: IntArray, rng: SeededRandom): Boolean {
        val i = grid.indexOf(0)
        if (i == -1) return true
        val digits = (1..9).toMutableList().also { rng.shuffle(it) }
        for (d in digits) {
            if (canPlace(grid, i, d)) {
                grid[i] = d
                if (fill(grid, rng)) return true
            }
        }
        grid[i] = 0
        return false
    }

    /** A puzzle with exactly one solution and, where it can, the difficulty's givens. */
    fun generate(seed: Int, difficulty: Difficulty): Pair<IntArray, IntArray> {
        val rng = SeededRandom(seed)
        val solution = IntArray(81)
        fill(solution, rng)
        val puzzle = solution.copyOf()
        var givens = 81
        for (i in (0 until 41).toMutableList().also { rng.shuffle(it) }) {
            if (givens <= difficulty.givens) break
            val mirror = 80 - i
            val keep = puzzle[i] to puzzle[mirror]
            puzzle[i] = 0
            puzzle[mirror] = 0
            if (countSolutions(puzzle) != 1) {
                puzzle[i] = keep.first
                puzzle[mirror] = keep.second
                continue
            }
            givens -= if (i == mirror) 1 else 2
        }
        for (i in (0 until 81).toMutableList().also { rng.shuffle(it) }) {
            if (givens <= difficulty.givens) break
            if (puzzle[i] == 0) continue
            val keep = puzzle[i]
            puzzle[i] = 0
            if (countSolutions(puzzle) != 1) puzzle[i] = keep else givens--
        }
        return puzzle to solution
    }

    /** Every filled cell whose digit repeats in its row, column or box. */
    fun conflicts(grid: IntArray): Set<Int> =
        (0 until 81).filter { i -> grid[i] != 0 && peers[i].any { grid[it] == grid[i] } }.toSet()

    fun completedUnits(grid: IntArray): List<List<Int>> =
        units.filter { unit -> unit.map { grid[it] }.filter { it != 0 }.toSet().size == 9 }
}

fun formatTime(seconds: Int): String = "%d:%02d".format(seconds / 60, seconds % 60)
