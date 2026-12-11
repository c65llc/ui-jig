// Almanac Calendar — Android.
// Starboard screen calendar.month (Month): The month as a grid of days, each with its events, and the place the app opens.

package com.example.almanac.calendar.calendar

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
fun MonthScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            Text("March 2027", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // title
            TextButton(onClick = { /* calendar.search */ }) { Text("Search") }  // search
            AlmanacFab(text = "New event", onClick = { /* event.edit */ })  // add
        }
        ViewSwitcher()  // views: the view-switcher widget
        LazyVerticalGrid(columns = GridCells.Fixed(7)) {  // grid
            item { Text("1") }
            item { Text("2") }
            item { Text("3 · Standup") }
            item { Text("4") }
            item { Text("5 · Dentist") }
            item { Text("6") }
            item { Text("7") }
        }
        LazyColumn { /* The selected day's events */ }  // agenda
        PhoneTabs()  // tabs: the phone-tabs widget
    }
}
