// Almanac Calendar — Android.
// Starboard screen calendar.week (Week): Seven days side by side, hour by hour, to see when there is room.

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
fun WeekScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            Text("Week 10", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // title
            TextButton(onClick = { /* calendar.day */ }) { Text("Today") }  // today
            AlmanacFab(text = "New event", onClick = { /* event.edit */ })  // add
        }
        ViewSwitcher()  // views: the view-switcher widget
        Row(Modifier.fillMaxWidth()) {  // all-day
            Card(colors = CardDefaults.cardColors(containerColor = tokens.colors.surfaceRaised), shape = RoundedCornerShape(DesignTokens.radiusMd)) {  // holiday
                Text("All-day · Spring break")
            }
        }
        Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // hours
            Row(Modifier.fillMaxWidth()) {  // days
                Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // hour-labels
                    Text("9 AM", color = tokens.colors.inkMuted)  // nine
                    Text("10 AM", color = tokens.colors.inkMuted)  // ten
                }
                Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // monday
                    EventChip()  // standup: the event-chip widget
                }
                Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // tuesday
                    EventChip()  // design-review: the event-chip widget
                }
                Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // wednesday
                    HorizontalDivider(color = tokens.colors.nowLine)  // now
                }
            }
        }
        PhoneTabs()  // tabs: the phone-tabs widget
    }
}
