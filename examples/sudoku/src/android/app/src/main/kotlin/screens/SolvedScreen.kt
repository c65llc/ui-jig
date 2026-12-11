package com.example.ninefold.screens

import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.ninefold.LocalTokens
import com.example.ninefold.components.PrimaryButton
import com.example.ninefold.components.QuietButton
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.game.formatTime

/** play.solved: the dialog when the last digit lands. */
@Composable
fun SolvedScreen(model: GameViewModel, home: () -> Unit) {
    val t = LocalTokens.current
    val s = model.state ?: return
    val context = LocalContext.current
    Dialog(onDismissRequest = home) {
        Column(
            Modifier.clip(RoundedCornerShape(t.radiusLg)).background(t.surface).padding(t.gapLg),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(t.gapSm),
        ) {
            Text("Solved", color = t.ink, fontSize = t.textXl.value.sp, fontWeight = t.weightStrong)
            Text(formatTime(s.elapsed), color = t.ink, fontSize = t.textHero.value.sp, fontWeight = t.weightGiven)
            if (s.newBest) {
                Text("New best time", color = t.success, fontWeight = t.weightStrong, fontSize = t.textSm.value.sp,
                    modifier = Modifier.clip(CircleShape).background(t.successSoft).padding(horizontal = t.gapSm, vertical = t.gapXs))
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(t.gapSm)) {
                for ((label, value) in listOf("Mistakes" to "${s.mistakes}", "Hints" to "${s.hints}",
                    "Best" to formatTime(model.best[s.difficulty] ?: s.elapsed))) {
                    Column(Modifier.weight(1f).clip(RoundedCornerShape(t.radiusMd)).background(t.surfaceRaised).padding(t.gapSm)) {
                        Text(value, color = t.ink, fontSize = t.textLg.value.sp, fontWeight = t.weightStrong)
                        Text(label, color = t.inkMuted, fontSize = t.textSm.value.sp)
                    }
                }
            }
            PrimaryButton("Next puzzle") { model.newGame(s.difficulty) }
            QuietButton("Share") {
                val text = "I solved a ${s.difficulty.label.lowercase()} Ninefold in ${formatTime(s.elapsed)}."
                context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null))
            }
            QuietButton("Home", home)
        }
    }
}
