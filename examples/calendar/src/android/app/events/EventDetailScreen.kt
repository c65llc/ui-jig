// Almanac Calendar — Android.
// Starboard screen event.detail (Event): Everything about one event, and the way to change or delete it.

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
fun EventDetailScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            TextButton(onClick = { /* calendar.month */ }) { Text("Back") }  // back
            TextButton(onClick = { /* event.edit */ }) { Text("Edit") }  // edit
        }
        Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // summary
            Text("Design review", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // title
            Text("Tue 9 March · 2:00 – 3:00 PM", color = tokens.colors.inkMuted)  // when
            ListRow()  // calendar: the list-row widget
        }
        Box(Modifier.height(160.dp))  // place: a map of Studio B
        LazyColumn { /* Invitees */ }  // invitees
        Text("Alert 10 minutes before", color = tokens.colors.inkMuted)  // alert
        Text("Notes", color = tokens.colors.inkMuted)  // notes
        TextButton(onClick = { /* event.delete */ }) { Text("Delete event") }  // delete
    }
}
