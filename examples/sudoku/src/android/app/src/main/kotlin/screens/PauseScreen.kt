package com.example.ninefold.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.components.PrimaryButton
import com.example.ninefold.components.QuietButton
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.game.formatTime

/** play.pause: a bottom sheet over the blurred board; the clock stops while it is up. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PauseScreen(model: GameViewModel, home: () -> Unit, settings: () -> Unit) {
    val t = LocalTokens.current
    val s = model.state ?: return
    ModalBottomSheet(onDismissRequest = { model.setPaused(false) }, containerColor = t.surface, scrimColor = t.scrim) {
        Column(
            Modifier.fillMaxWidth().padding(t.gapLg),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(t.gapSm),
        ) {
            Text("Paused", color = t.ink, fontSize = t.textXl.value.sp, fontWeight = t.weightStrong)
            Text("${s.difficulty.label} · ${formatTime(s.elapsed)} · ${s.mistakes} mistakes", color = t.inkMuted)
            PrimaryButton("Resume") { model.setPaused(false) }
            QuietButton("Restart this puzzle") { model.restart() }
            QuietButton("New game", home)
            QuietButton("Settings", settings)
        }
    }
}
