package com.example.ninefold.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.components.ChipPicker
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.game.Settings

/** settings.main: appearance, board size and the assists a player can turn off. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(model: GameViewModel, back: () -> Unit) {
    val t = LocalTokens.current
    val s = model.settings
    fun set(change: Settings) = model.updateSettings(change)
    Scaffold(
        containerColor = t.surface,
        topBar = {
            TopAppBar(
                title = { Text("Settings", color = t.ink) },
                navigationIcon = { IconButton(onClick = back) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Back", tint = t.ink) } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = t.surface),
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(t.gapMd),
            verticalArrangement = Arrangement.spacedBy(t.gapMd),
        ) {
            Text("LOOK", color = t.inkMuted, fontSize = t.textSm.value.sp, fontWeight = t.weightStrong)
            Text("Appearance", color = t.ink, fontWeight = t.weightStrong)
            ChipPicker(listOf("auto" to "Auto", "light" to "Light", "dark" to "Dark"), s.appearance) { set(s.copy(appearance = it)) }
            Text("Board size", color = t.ink, fontWeight = t.weightStrong)
            ChipPicker(listOf("compact" to "Compact", "standard" to "Standard", "relaxed" to "Large"), s.density) { set(s.copy(density = it)) }
            Text("ASSISTS", color = t.inkMuted, fontSize = t.textSm.value.sp, fontWeight = t.weightStrong)
            @Composable
            fun Toggle(label: String, on: Boolean, change: (Boolean) -> Unit) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(label, color = t.ink)
                    Switch(on, change, colors = SwitchDefaults.colors(checkedTrackColor = t.accent, checkedThumbColor = t.accentInk))
                }
            }
            Toggle("Highlight row, column and box", s.highlightPeers) { set(s.copy(highlightPeers = it)) }
            Toggle("Show conflicts", s.showConflicts) { set(s.copy(showConflicts = it)) }
            Toggle("Clear notes automatically", s.autoClearNotes) { set(s.copy(autoClearNotes = it)) }
            Toggle("Show the timer", s.showTimer) { set(s.copy(showTimer = it)) }
            Toggle("Haptics", s.haptics) { set(s.copy(haptics = it)) }
        }
    }
}
