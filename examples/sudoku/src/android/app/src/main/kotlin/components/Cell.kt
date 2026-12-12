package com.example.ninefold.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.design.ComponentContracts.Cell
import com.example.ninefold.design.DesignTokens

/** One of the 81 cells, in one of the highlight states Cell names. */
@Composable
fun Cell(cell: Cell, notes: Int, flashing: Boolean, onSelect: () -> Unit, modifier: Modifier = Modifier) {
    val t = LocalTokens.current
    val bg = when (cell.highlight) {
        Cell.HighlightValue.Selected -> t.cellSelectedBg
        Cell.HighlightValue.Match -> t.cellMatchBg
        Cell.HighlightValue.Conflict -> t.cellConflictBg
        Cell.HighlightValue.Hint -> t.cellHintBg
        Cell.HighlightValue.Solved -> t.cellSolvedBg
        else -> t.cellBg
    }
    val ink = when {
        cell.highlight == Cell.HighlightValue.Conflict -> t.cellConflictInk
        cell.given -> t.cellGivenInk
        else -> t.cellEntryInk
    }
    Box(
        modifier
            .aspectRatio(1f)
            .background(bg)
            .background(if (cell.highlight == Cell.HighlightValue.Peer) t.cellPeerVeil else Color.Transparent)
            .background(if (flashing) t.cellSolvedBg else Color.Transparent)
            .clickable(onClick = onSelect)
            .semantics {
                contentDescription = if (cell.digit == 0L) "Empty" else "${cell.digit}${if (cell.given) ", given" else ""}"
                selected = cell.highlight == Cell.HighlightValue.Selected
            },
        contentAlignment = Alignment.Center,
    ) {
        AnimatedContent(
            targetState = cell.digit,
            transitionSpec = {
                (scaleIn(tween(DesignTokens.motionSettle.inWholeMilliseconds.toInt(), easing = DesignTokens.easePop), initialScale = 0.6f) +
                    fadeIn()) togetherWith fadeOut()
            },
            label = "digit",
        ) { digit ->
            if (digit != 0L) {
                Text(
                    "$digit",
                    color = ink,
                    fontSize = t.cellDigitSize.value.sp,
                    fontWeight = if (cell.given) t.weightGiven else t.weightEntry,
                    fontFamily = FontFamily.SansSerif,
                )
            } else if (notes != 0) {
                PencilMarks(notes, t)
            }
        }
    }
}

@Composable
private fun PencilMarks(notes: Int, t: DesignTokens) {
    Column(Modifier.fillMaxSize().padding(2.dp)) {
        for (r in 0 until 3) {
            Row(Modifier.weight(1f)) {
                for (c in 1..3) {
                    val d = r * 3 + c
                    Box(Modifier.weight(1f).fillMaxSize(), contentAlignment = Alignment.Center) {
                        if (notes and (1 shl d) != 0) Text("$d", color = t.cellNoteInk, fontSize = t.cellNoteSize.value.sp)
                    }
                }
            }
        }
    }
}
