package com.example.ninefold.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.components.BoardGrid
import com.example.ninefold.components.Keypad
import com.example.ninefold.components.TimerLabel
import com.example.ninefold.components.ToolRow
import com.example.ninefold.game.GameViewModel

/** play.board: the puzzle, the tools and the keypad. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BoardScreen(model: GameViewModel, home: () -> Unit, settings: () -> Unit) {
    val t = LocalTokens.current
    val state = model.state ?: return
    DisposableEffect(Unit) {
        model.startClock()
        onDispose { model.stopClock() }
    }
    Scaffold(
        containerColor = t.surface,
        topBar = {
            TopAppBar(
                title = { Text(state.difficulty.label + if (state.daily) " · Daily" else "", color = t.ink, fontWeight = t.weightStrong) },
                navigationIcon = { IconButton(onClick = home) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Home", tint = t.ink) } },
                actions = {
                    if (model.settings.showTimer) TimerLabel(state.elapsed, state.paused)
                    IconButton(onClick = { model.setPaused(true) }) { Icon(Icons.Filled.Pause, "Pause", tint = t.ink) }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = t.surface),
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).padding(horizontal = t.gapSm),
            verticalArrangement = Arrangement.spacedBy(t.gapMd),
        ) {
            BoardGrid(
                model,
                Modifier
                    .shadow(t.elevation[1].blur / 2, clip = false)
                    .blur(if (state.paused) 12.dp else 0.dp), // a pause is not a free look
            )
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Mistakes ${state.mistakes}", color = t.inkMuted, fontSize = t.textSm.value.sp)
                if (state.hintCell >= 0) {
                    Text("Only ${state.grid[state.hintCell]} fits here", color = t.hint, fontSize = t.textSm.value.sp, fontWeight = t.weightStrong)
                }
                Text("Hints ${state.hints}", color = t.inkMuted, fontSize = t.textSm.value.sp)
            }
            ToolRow(model)
            Keypad(model)
        }
    }
    if (state.paused) PauseScreen(model, home = home, settings = settings)
    if (state.solved) SolvedScreen(model, home = home)
}
