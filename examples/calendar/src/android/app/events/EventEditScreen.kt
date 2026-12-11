// Almanac Calendar — Android.
// Starboard screen event.edit (New event): Make an event or change one; the same form for both.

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
fun EventEditScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            TextButton(onClick = { /* calendar.month */ }) { Text("Cancel") }  // cancel
            Text("New event", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // heading
            AlmanacFab(text = "Add", onClick = { /* event.detail */ })  // save
        }
        Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // form
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Title") })  // title
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Location or video call") })  // place
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("All day") })  // all-day
            DateTimeField()  // starts: the date-time-field widget
            DateTimeField()  // ends: the date-time-field widget
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Calendar") })  // calendar
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Alert") })  // alert
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Invitees") })  // invitees
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Notes") })  // notes
        }
    }
}
