// Almanac Calendar — Android.
// Starboard screen calendar.search (Search): Find events by title, place or notes, newest first.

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
fun SearchScreen() {
    val tokens = LocalAlmanacTokens.current
    Column(Modifier.fillMaxSize().background(tokens.colors.surface).padding(tokens.gapMd)) {
        SearchBar()  // search: the search-bar widget
        LazyColumn { /* Matching events */ }  // results
    }
}
