package com.example.ninefold.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.design.ComponentContracts.Key
import com.example.ninefold.game.GameViewModel

/** The digits 1 to 9 in one row, each with how many are left to place. */
@Composable
fun Keypad(model: GameViewModel) {
    val tokens = LocalTokens.current
    val haptics = LocalHapticFeedback.current
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(tokens.gapXs)) {
        for (d in 1..9) {
            val key = Key.resolved(digit = d.toLong(), remaining = model.remaining(d).toLong())
            Column(
                Modifier
                    .weight(1f)
                    .defaultMinSize(minHeight = tokens.keyTarget) // nine keys share the row's width
                    .clip(RoundedCornerShape(tokens.keyRadius))
                    .background(tokens.keyBg)
                    .clickable {
                        model.enter(d)
                        if (model.settings.haptics) haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    }
                    .semantics { contentDescription = "$d, ${key.remaining} left" },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text("${key.digit}", color = if (key.remaining == 0L) tokens.keyDoneInk else tokens.keyInk,
                    fontSize = tokens.textXl.value.sp, fontWeight = tokens.weightStrong)
                Text(if (key.remaining > 0) "${key.remaining}" else " ", color = tokens.keyCountInk, fontSize = tokens.textNote.value.sp)
            }
        }
    }
}
