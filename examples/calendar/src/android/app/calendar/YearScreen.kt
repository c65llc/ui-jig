// Almanac Calendar — Android.
// Starboard screen calendar.year (Year): Twelve small months at once, to see busy weeks and jump to any day.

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
fun YearScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            Text("2027", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // title
            TextButton(onClick = { /* calendar.day */ }) { Text("Today") }  // today
            AlmanacFab(text = "New event", onClick = { /* event.edit */ })  // add
        }
        ViewSwitcher()  // views: the view-switcher widget
        LazyVerticalGrid(columns = GridCells.Fixed(3)) {  // months
            item { Text("January") }
            item { Text("February") }
            item { Text("March") }
            item { Text("April") }
            item { Text("May") }
            item { Text("June") }
        }
        PhoneTabs()  // tabs: the phone-tabs widget
    }
}
