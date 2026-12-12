// Almanac Calendar — Android.
// Starboard screen calendars.manage (Calendars): Show or hide each calendar, change its colour, and add one.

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
fun CalendarsScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            Text("Calendars", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // heading
            TextButton(onClick = { /* calendar.month */ }) { Text("Done") }  // done
        }
        AccountHeader()  // account: the account-header widget
        LazyColumn { /* Calendars, each with a show check */ }  // calendars
        AlmanacFab(text = "Add calendar", onClick = { /* calendars.new */ })  // add
    }
}
