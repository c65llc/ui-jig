// Almanac Calendar — Android.
// Starboard screen calendar.day (Day): One day hour by hour, with the selected event's details beside it on wide screens.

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
fun DayScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            Text("Wednesday 10 March", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // title
            AlmanacFab(text = "New event", onClick = { /* event.edit */ })  // add
        }
        ViewSwitcher()  // views: the view-switcher widget
        SingleChoiceSegmentedButtonRow {  // week-strip
            SegmentedButton(selected = true, onClick = {}, shape = SegmentedButtonDefaults.itemShape(0, 5)) { Text("M 8") }
            SegmentedButton(selected = false, onClick = {}, shape = SegmentedButtonDefaults.itemShape(1, 5)) { Text("T 9") }
            SegmentedButton(selected = false, onClick = {}, shape = SegmentedButtonDefaults.itemShape(2, 5)) { Text("W 10") }
            SegmentedButton(selected = false, onClick = {}, shape = SegmentedButtonDefaults.itemShape(3, 5)) { Text("T 11") }
            SegmentedButton(selected = false, onClick = {}, shape = SegmentedButtonDefaults.itemShape(4, 5)) { Text("F 12") }
        }
        Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // hours
            EventChip()  // standup: the event-chip widget
            HorizontalDivider(color = tokens.colors.nowLine)  // now
            EventChip()  // lunch: the event-chip widget
        }
        PhoneTabs()  // tabs: the phone-tabs widget
    }
}
