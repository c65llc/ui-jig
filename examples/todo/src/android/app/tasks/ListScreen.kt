// Almanac Tasks — Android.
// Starboard screen list.tasks (List): One list's tasks, open first, completed below, and the bar that adds a task.

package com.example.almanac.tasks.tasks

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
fun ListScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            TextButton(onClick = { /* lists.home */ }) { Text("Lists") }  // back
            Text("Groceries", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // title
            TextButton(onClick = { /* list.new */ }) { Text("Rename") }  // rename
        }
        LazyColumn { /* Open tasks */ }  // open
        Column(Modifier, verticalArrangement = Arrangement.spacedBy(tokens.gapSm)) {  // completed
            LazyColumn { /* Completed tasks */ }  // done
        }
        AddTaskBar()  // add: the add-task-bar widget
    }
}
