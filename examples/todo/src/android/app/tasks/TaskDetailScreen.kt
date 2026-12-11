// Almanac Tasks — Android.
// Starboard screen task.detail (Task): Everything about one task, its steps, My Day, the reminder, due date and notes, and the way to delete it.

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
fun TaskDetailScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Row(horizontalArrangement = Arrangement.spacedBy(tokens.gapSm), verticalAlignment = Alignment.CenterVertically) {  // app-bar
            TextButton(onClick = { /* list.tasks */ }) { Text("Back") }  // back
        }
        Row(Modifier.fillMaxWidth()) {  // summary
            TextButton(onClick = { /*  */ }) { Text("Complete") }  // check
            OutlinedTextField(value = "", onValueChange = {}, label = { Text("Oat milk") })  // title
            TextButton(onClick = { /*  */ }) { Text("Important") }  // star
        }
        LazyColumn { /* Steps */ }  // steps
        TextButton(onClick = { /*  */ }) { Text("Add to My Day") }  // my-day
        DateTimeField()  // due: the date-time-field widget
        OutlinedTextField(value = "", onValueChange = {}, label = { Text("Remind me") })  // remind
        OutlinedTextField(value = "", onValueChange = {}, label = { Text("Notes") })  // notes
        Row(Modifier.fillMaxWidth()) {  // footer
            Text("Created today", color = tokens.colors.inkMuted)  // created
            TextButton(onClick = { /* task.delete */ }) { Text("Delete task") }  // delete
        }
    }
}
