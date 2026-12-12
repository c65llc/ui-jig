package com.example.ninefold.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.components.ChipPicker
import com.example.ninefold.components.PrimaryButton
import com.example.ninefold.game.Difficulty
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.game.formatTime

/** home.start: continue the game in progress, or choose a difficulty and start one. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(model: GameViewModel, play: () -> Unit, settings: () -> Unit) {
    val t = LocalTokens.current
    var difficulty by rememberSaveable { mutableStateOf(Difficulty.Medium) }
    Scaffold(
        containerColor = t.surface,
        topBar = {
            TopAppBar(
                title = {},
                actions = {
                    // Statistics is proposed on Android: see home.stats in screens.yaml.
                    IconButton(onClick = settings) { Icon(Icons.Outlined.Settings, "Settings", tint = t.ink) }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = t.surface),
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(t.gapMd),
            verticalArrangement = Arrangement.spacedBy(t.gapLg),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(t.gapXs)) {
                Mark()
                Text("Ninefold", color = t.ink, fontSize = t.textXl.value.sp, fontWeight = t.weightGiven)
                Text("Nine rows, nine columns, nine boxes. One answer.", color = t.inkMuted, textAlign = TextAlign.Center)
            }
            model.state?.takeIf { !it.solved }?.let { saved ->
                Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(t.radiusLg)).background(t.accentSoft).clickable(onClick = play).padding(t.gapMd),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("Continue", color = t.ink, fontWeight = t.weightStrong)
                    Text("  ${saved.difficulty.label} · ${formatTime(saved.elapsed)}", color = t.inkMuted, modifier = Modifier.weight(1f))
                    Icon(Icons.Filled.PlayArrow, null, tint = t.accentStrong)
                }
            }
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(t.gapSm)) {
                Text("NEW GAME", color = t.inkMuted, fontSize = t.textSm.value.sp, fontWeight = t.weightStrong)
                ChipPicker(Difficulty.entries.map { it to it.label }, difficulty) { difficulty = it }
                PrimaryButton("Start") { model.newGame(difficulty); play() }
            }
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(t.radiusLg)).background(t.surfaceRaised)
                    .clickable { model.newGame(Difficulty.Medium, seed = dailySeed(), daily = true); play() }
                    .padding(t.gapMd),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Outlined.CalendarMonth, null, tint = t.accentStrong)
                Spacer(Modifier.size(t.gapSm))
                Text("Daily puzzle", color = t.ink, fontWeight = t.weightStrong)
            }
        }
    }
}

/** The day's seed, the same FNV-1a hash of the date as the web version. */
fun dailySeed(date: java.time.LocalDate = java.time.LocalDate.now(java.time.ZoneOffset.UTC)): Int {
    var h = 2166136261u.toInt()
    for (ch in date.toString()) h = (h xor ch.code) * 16777619
    return h
}

@Composable
private fun Mark() {
    val t = LocalTokens.current
    Column(Modifier.clip(RoundedCornerShape(t.radiusLg)).background(t.borderStrong).padding(3.dp)) {
        for (r in 0 until 3) {
            Row {
                for (c in 0 until 3) {
                    val centre = r == 1 && c == 1
                    Column(
                        Modifier.size(30.dp).background(if (centre) t.accentSoft else t.surfaceRaised),
                        verticalArrangement = Arrangement.Center,
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        if (r == c) Text("${r * 4 + 1}", color = if (centre) t.accentStrong else t.ink, fontWeight = t.weightGiven)
                    }
                }
            }
        }
    }
}
