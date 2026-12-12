// Almanac Tasks — Android.
// Starboard screen list.new (New list): Name a list and pick its colour; the same dialog renames one.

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
fun NewListScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        Text("New list", style = MaterialTheme.typography.titleLarge, color = tokens.colors.ink)  // heading
        OutlinedTextField(value = "", onValueChange = {}, label = { Text("Name") })  // name
        ColorPicker()  // colour: the color-picker widget
        Row(Modifier.fillMaxWidth()) {  // buttons
            TextButton(onClick = { /*  */ }) { Text("Cancel") }  // cancel
            AlmanacFab(text = "Create list", onClick = { /* list.tasks */ })  // create
        }
    }
}
