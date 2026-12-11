// Almanac Tasks — Android.
// Starboard screen lists.home (Lists): Where the phone app opens, the smart lists above the person's own lists and groups.

package com.example.almanac.tasks.lists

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
import com.example.almanac.tasks.components.*
import com.example.almanac.tasks.design.DesignTokens
import com.example.almanac.tasks.design.LocalAlmanacTokens

@Composable
fun ListsScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        AccountHeader()  // account: the account-header widget
        TextButton(onClick = { /* tasks.search */ }) { Text("Search") }  // search
        Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // smart
            ListRow()  // my-day: the list-row widget
            ListRow()  // important: the list-row widget
            ListRow()  // planned: the list-row widget
        }
        LazyColumn { /* The person's own lists */ }  // lists
        Row(Modifier.fillMaxWidth()) {  // footer
            AlmanacFab(text = "New list", onClick = { /* list.new */ })  // new-list
            TextButton(onClick = { /* settings.list */ }) { Text("Settings") }  // settings
        }
    }
}
