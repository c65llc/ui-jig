package com.example.ninefold.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import com.example.ninefold.LocalTokens
import com.example.ninefold.design.ComponentContracts.Cell
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.game.Sudoku

/** The 9×9 board: nine boxes on the frame colour, hairlines between cells. */
@Composable
fun BoardGrid(model: GameViewModel, modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    val s = model.state ?: return
    val conflicts = if (model.settings.showConflicts) Sudoku.conflicts(s.grid) else emptySet()
    val peers = if (model.settings.highlightPeers) Sudoku.peers[s.selected].toSet() else emptySet()
    val digit = s.grid[s.selected]
    fun highlight(i: Int) = when {
        i in conflicts -> Cell.HighlightValue.Conflict
        i == s.hintCell -> Cell.HighlightValue.Hint
        i == s.selected -> Cell.HighlightValue.Selected
        digit != 0 && s.grid[i] == digit -> Cell.HighlightValue.Match
        i in peers -> Cell.HighlightValue.Peer
        else -> Cell.HighlightValue.None
    }
    Column(
        modifier
            .widthIn(max = t.boardMax)
            .fillMaxWidth()
            .aspectRatio(1f)
            .clip(RoundedCornerShape(t.boardRadius))
            .background(t.boardFrame)
            .padding(t.boardFrameWidth),
        verticalArrangement = Arrangement.spacedBy(t.boardFrameWidth),
    ) {
        for (band in 0 until 3) {
            Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(t.boardFrameWidth)) {
                for (stack in 0 until 3) {
                    val b = band * 3 + stack
                    Column(Modifier.weight(1f).background(t.boardLine), verticalArrangement = Arrangement.spacedBy(t.boardLineWidth)) {
                        for (r in 0 until 3) {
                            Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(t.boardLineWidth)) {
                                for (c in 0 until 3) {
                                    val i = (b / 3 * 3 + r) * 9 + (b % 3) * 3 + c
                                    Cell(
                                        Cell.resolved(digit = s.grid[i].toLong(), given = s.puzzle[i] != 0, highlight = highlight(i)),
                                        notes = s.notes[i],
                                        flashing = i in model.flash,
                                        onSelect = { model.select(i) },
                                        modifier = Modifier.weight(1f),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
