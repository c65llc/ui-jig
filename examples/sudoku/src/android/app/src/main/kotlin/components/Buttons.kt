package com.example.ninefold.components

import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import com.example.ninefold.LocalTokens

/** The filled primary pill; one per screen. */
@Composable
fun PrimaryButton(label: String, onClick: () -> Unit) {
    val t = LocalTokens.current
    Button(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = t.buttonTarget),
        shape = RoundedCornerShape(t.buttonRadius),
        colors = ButtonDefaults.buttonColors(containerColor = t.buttonBg, contentColor = t.buttonInk),
    ) { Text(label, fontWeight = t.weightStrong) }
}

/** A quiet action: the label alone, in the accent. */
@Composable
fun QuietButton(label: String, onClick: () -> Unit) {
    val t = LocalTokens.current
    TextButton(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = t.buttonTarget),
        colors = ButtonDefaults.textButtonColors(contentColor = t.buttonQuietInk),
    ) { Text(label, fontWeight = t.weightStrong) }
}
