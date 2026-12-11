// Almanac Calendar — Android.
// Starboard screen settings.list (Settings): The same settings as a pushed list on phones and tablets.

package com.example.almanac.calendar.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.almanac.calendar.components.*
import com.example.almanac.calendar.design.DesignTokens
import com.example.almanac.calendar.design.LocalAlmanacTokens

@Composable
fun SettingsScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            TextButton(onClick = { /* calendar.month */ }) { Text("Back") }  // back
            Text("Settings", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // heading
        }
        AccountHeader()  // account: the account-header widget
        LazyColumn { /* Settings */ }  // options
    }
}
