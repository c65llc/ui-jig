package com.example.ninefold.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Undo
import androidx.compose.material.icons.outlined.Backspace
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Lightbulb
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.sp
import com.example.ninefold.LocalTokens
import com.example.ninefold.game.GameViewModel

/** Undo, erase, notes and hint; notes stays filled while it is on. */
@Composable
fun ToolRow(model: GameViewModel) {
    val t = LocalTokens.current
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(t.gapXs)) {
        Tool("Undo", Icons.AutoMirrored.Outlined.Undo) { model.undo() }
        Tool("Erase", Icons.Outlined.Backspace) { model.erase() }
        Tool("Notes", Icons.Outlined.Edit, on = model.state?.notesMode == true) { model.toggleNotes() }
        Tool("Hint", Icons.Outlined.Lightbulb) { model.hint() }
    }
}

@Composable
private fun RowScope.Tool(label: String, icon: ImageVector, on: Boolean = false, action: () -> Unit) {
    val t = LocalTokens.current
    Column(
        Modifier
            .weight(1f)
            .defaultMinSize(minHeight = t.toolTarget)
            .clip(RoundedCornerShape(t.radiusMd))
            .background(if (on) t.toolOnBg else Color.Transparent)
            .clickable(onClick = action),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        val ink = if (on) t.toolOnInk else t.toolInk
        Icon(icon, contentDescription = null, tint = ink)
        Text(label, color = ink, fontSize = t.textSm.value.sp)
    }
}
