// Almanac Calendar — Android.
// Starboard screen event.delete (Delete a repeating event): Asks whether deleting a repeating event removes this one or every one after it.

package com.example.almanac.calendar.events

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
fun DeleteEventScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Text("Delete “Standup”?", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // question
        Text("This is a repeating event.", color = tokens.colors.inkMuted)  // detail
        Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // choices
            TextButton(onClick = { /* calendar.month */ }) { Text("Delete this event only") }  // this-only
            TextButton(onClick = { /* calendar.month */ }) { Text("Delete all future events") }  // all-future
            TextButton(onClick = { /* event.detail */ }) { Text("Cancel") }  // cancel
        }
    }
}
