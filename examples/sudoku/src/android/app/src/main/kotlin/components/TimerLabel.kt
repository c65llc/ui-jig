package com.example.ninefold.components

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.game.formatTime

/** The game clock in the top app bar. */
@Composable
fun TimerLabel(seconds: Int, paused: Boolean) {
    val t = LocalTokens.current
    Text(
        formatTime(seconds),
        color = if (paused) t.timerPausedInk else t.timerInk,
        fontSize = t.textMd.value.sp,
        fontFeatureSettings = "tnum",
    )
}
