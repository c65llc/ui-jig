// Almanac Tasks — Android.
// Starboard screen task.delete (Delete a task): Asks before deleting a task with steps or notes; a bare task is deleted with Undo instead.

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
fun DeleteTaskScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Text("Delete “Plan the garden”?", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // question
        Text("Its three steps and notes go too.", color = tokens.colors.inkMuted)  // detail
        Row(Modifier.fillMaxWidth()) {  // choices
            TextButton(onClick = { /*  */ }) { Text("Cancel") }  // cancel
            TextButton(onClick = { /* list.tasks */ }) { Text("Delete task") }  // delete
        }
    }
}
