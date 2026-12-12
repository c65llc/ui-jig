package com.example.ninefold.game

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

data class Settings(
    val appearance: String = "auto",
    val density: String = "standard",
    val highlightPeers: Boolean = true,
    val showConflicts: Boolean = true,
    val autoClearNotes: Boolean = true,
    val showTimer: Boolean = true,
    val haptics: Boolean = true,
)

data class GameState(
    val seed: Int,
    val difficulty: Difficulty,
    val daily: Boolean,
    val puzzle: IntArray,
    val solution: IntArray,
    val grid: IntArray,
    val notes: IntArray,
    val selected: Int,
    val notesMode: Boolean = false,
    val history: List<Move> = emptyList(),
    val mistakes: Int = 0,
    val hints: Int = 0,
    val elapsed: Int = 0,
    val paused: Boolean = false,
    val solved: Boolean = false,
    val hintCell: Int = -1,
    val newBest: Boolean = false,
) {
    data class Move(val cell: Int, val digit: Int, val notes: IntArray)
}

/**
 * The game in play and the player's settings. A null [prefs] keeps
 * everything in memory, which the unit tests use.
 */
class GameViewModel(private val prefs: SharedPreferences? = null) : ViewModel() {
    private var current by mutableStateOf<GameState?>(null)

    /** The game in play. Every change is saved, so a game survives the process being killed. */
    var state: GameState?
        get() = current
        private set(value) {
            current = value
            saveGame(value)
        }
    var settings by mutableStateOf(Settings())
        private set
    var flash by mutableStateOf(emptySet<Int>())
        private set
    var best by mutableStateOf(emptyMap<Difficulty, Int>())
        private set
    private var clock: Job? = null

    init {
        prefs?.let { p ->
            settings = Settings(
                appearance = p.getString("appearance", "auto")!!,
                density = p.getString("density", "standard")!!,
                highlightPeers = p.getBoolean("highlightPeers", true),
                showConflicts = p.getBoolean("showConflicts", true),
                autoClearNotes = p.getBoolean("autoClearNotes", true),
                showTimer = p.getBoolean("showTimer", true),
                haptics = p.getBoolean("haptics", true),
            )
            current = p.getString(GAME_KEY, null)?.let(::decodeGame)
            best = Difficulty.entries.mapNotNull { d -> p.getInt("best.${d.name}", -1).takeIf { it >= 0 }?.let { d to it } }.toMap()
        }
    }

    fun updateSettings(change: Settings) {
        settings = change
        prefs?.edit()?.apply {
            putString("appearance", change.appearance)
            putString("density", change.density)
            putBoolean("highlightPeers", change.highlightPeers)
            putBoolean("showConflicts", change.showConflicts)
            putBoolean("autoClearNotes", change.autoClearNotes)
            putBoolean("showTimer", change.showTimer)
            putBoolean("haptics", change.haptics)
            apply()
        }
    }

    fun newGame(difficulty: Difficulty, seed: Int = (0..Int.MAX_VALUE).random(), daily: Boolean = false) {
        val (puzzle, solution) = Sudoku.generate(seed, difficulty)
        state = GameState(seed, difficulty, daily, puzzle, solution, puzzle.copyOf(), IntArray(81), puzzle.indexOf(0))
        flash = emptySet()
    }

    private fun isGiven(i: Int) = state?.puzzle?.get(i) != 0

    fun select(i: Int) {
        if (i !in 0 until 81) return
        state = state?.copy(selected = i, hintCell = -1)
    }

    fun toggleNotes() {
        state = state?.let { it.copy(notesMode = !it.notesMode) }
    }

    fun enter(d: Int) {
        val s = state ?: return
        val i = s.selected
        if (s.solved || s.paused || isGiven(i)) return
        val move = GameState.Move(i, s.grid[i], s.notes.copyOf())
        if (s.notesMode && s.grid[i] == 0) {
            val notes = s.notes.copyOf().also { it[i] = it[i] xor (1 shl d) }
            state = s.copy(notes = notes, history = s.history + move)
            return
        }
        if (s.grid[i] == d) return
        val grid = s.grid.copyOf().also { it[i] = d }
        val notes = s.notes.copyOf().also { it[i] = 0 }
        if (settings.autoClearNotes) Sudoku.peers[i].forEach { notes[it] = notes[it] and (1 shl d).inv() }
        flash = Sudoku.completedUnits(grid).filter { i in it }.flatten().toSet()
        var next = s.copy(grid = grid, notes = notes, history = s.history + move,
            mistakes = s.mistakes + if (d != s.solution[i]) 1 else 0)
        if (grid.contentEquals(s.solution)) next = finish(next)
        state = next
    }

    fun erase() {
        val s = state ?: return
        if (s.solved || s.paused) return // a won game takes no more moves
        val i = s.selected
        if (isGiven(i) || (s.grid[i] == 0 && s.notes[i] == 0)) return
        state = s.copy(
            grid = s.grid.copyOf().also { it[i] = 0 },
            notes = s.notes.copyOf().also { it[i] = 0 },
            history = s.history + GameState.Move(i, s.grid[i], s.notes.copyOf()),
        )
    }

    fun undo() {
        val s = state ?: return
        if (s.solved || s.paused) return
        val last = s.history.lastOrNull() ?: return
        state = s.copy(
            grid = s.grid.copyOf().also { it[last.cell] = last.digit },
            notes = last.notes,
            selected = last.cell,
            history = s.history.dropLast(1),
        )
        flash = emptySet()
    }

    /** Fills the selected cell if it is empty or wrong, otherwise the emptiest cell, and points at it. */
    fun hint() {
        val s = state ?: return
        if (s.solved) return
        var target = s.selected
        if (isGiven(target) || s.grid[target] == s.solution[target]) {
            target = (0 until 81).filter { s.grid[it] == 0 }
                .minByOrNull { c -> (1..9).count { Sudoku.canPlace(s.grid, c, it) } } ?: return
        }
        state = s.copy(selected = target, notesMode = false, hints = s.hints + 1)
        enter(s.solution[target])
        state = state?.copy(hintCell = target)
    }

    fun setPaused(paused: Boolean) {
        val s = state ?: return
        if (!s.solved) state = s.copy(paused = paused)
    }

    fun restart() {
        val s = state ?: return
        state = s.copy(grid = s.puzzle.copyOf(), notes = IntArray(81), history = emptyList(),
            mistakes = 0, hints = 0, elapsed = 0, paused = false)
    }

    fun remaining(d: Int): Int = 9 - (state?.grid?.count { it == d } ?: 0)

    fun startClock() {
        clock?.cancel()
        clock = viewModelScope.launch {
            while (true) {
                delay(1000)
                val s = state ?: continue
                if (!s.paused && !s.solved) state = s.copy(elapsed = s.elapsed + 1)
            }
        }
    }

    fun stopClock() {
        clock?.cancel()
    }

    private fun finish(s: GameState): GameState {
        val previous = best[s.difficulty]
        val newBest = previous == null || s.elapsed < previous
        if (newBest) {
            best = best + (s.difficulty to s.elapsed)
            prefs?.edit()?.putInt("best.${s.difficulty.name}", s.elapsed)?.apply()
        }
        return s.copy(solved = true, newBest = newBest)
    }

    private fun saveGame(s: GameState?) {
        val p = prefs ?: return
        p.edit().apply {
            if (s == null || s.solved) remove(GAME_KEY) else putString(GAME_KEY, encodeGame(s))
        }.apply()
    }

    private companion object {
        const val GAME_KEY = "game"

        fun ints(a: IntArray) = org.json.JSONArray(a.toList())
        fun ints(a: org.json.JSONArray) = IntArray(a.length()) { a.getInt(it) }

        fun encodeGame(s: GameState): String = org.json.JSONObject().apply {
            put("seed", s.seed); put("difficulty", s.difficulty.name); put("daily", s.daily)
            put("puzzle", ints(s.puzzle)); put("solution", ints(s.solution)); put("grid", ints(s.grid))
            put("notes", ints(s.notes)); put("selected", s.selected); put("notesMode", s.notesMode)
            put("mistakes", s.mistakes); put("hints", s.hints); put("elapsed", s.elapsed); put("paused", s.paused)
            put("history", org.json.JSONArray(s.history.map { m ->
                org.json.JSONObject().put("cell", m.cell).put("digit", m.digit).put("notes", ints(m.notes))
            }))
        }.toString()

        /** The saved game, or null when it cannot be read (an older format): the player starts a new one. */
        fun decodeGame(text: String): GameState? = runCatching {
            val o = org.json.JSONObject(text)
            val history = o.getJSONArray("history")
            GameState(
                seed = o.getInt("seed"), difficulty = Difficulty.valueOf(o.getString("difficulty")), daily = o.getBoolean("daily"),
                puzzle = ints(o.getJSONArray("puzzle")), solution = ints(o.getJSONArray("solution")),
                grid = ints(o.getJSONArray("grid")), notes = ints(o.getJSONArray("notes")),
                selected = o.getInt("selected"), notesMode = o.getBoolean("notesMode"),
                history = List(history.length()) { k ->
                    val m = history.getJSONObject(k)
                    GameState.Move(m.getInt("cell"), m.getInt("digit"), ints(m.getJSONArray("notes")))
                },
                mistakes = o.getInt("mistakes"), hints = o.getInt("hints"), elapsed = o.getInt("elapsed"),
                // A restored game waits on the board, paused, for the player to come back to it.
                paused = true,
            )
        }.getOrNull()
    }
}
