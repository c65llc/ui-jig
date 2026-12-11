// Almanac Calendar — Android.
// Starboard screen calendars.new (New calendar): Name a calendar and pick its colour.

package com.example.almanac.calendar.calendars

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
fun NewCalendarScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Text("New calendar", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // heading
        OutlinedTextField(value = "", onValueChange = {}, label = { Text("Name") })  // name
        ColorPicker()  // colour: the color-picker widget
        Row(Modifier.fillMaxWidth()) {  // buttons
            TextButton(onClick = { /* calendar.month */ }) { Text("Cancel") }  // cancel
            AlmanacFab(text = "Create", onClick = { /* calendar.month */ })  // create
        }
    }
}
