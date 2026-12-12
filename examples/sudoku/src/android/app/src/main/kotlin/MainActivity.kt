package com.example.ninefold

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.ProcessLifecycleOwner
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.example.ninefold.design.DesignColorValues
import com.example.ninefold.design.DesignTokens
import com.example.ninefold.game.GameViewModel
import com.example.ninefold.screens.BoardScreen
import com.example.ninefold.screens.HomeScreen
import com.example.ninefold.screens.SettingsScreen

/** The tokens for the current appearance and board size, for every composable below. */
val LocalTokens = staticCompositionLocalOf<DesignTokens> { error("No tokens") }

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val prefs = getSharedPreferences("ninefold", Context.MODE_PRIVATE)
        setContent {
            val model: GameViewModel = viewModel { GameViewModel(prefs) }
            // Leaving the app pauses the game.
            ProcessLifecycleOwner.get().lifecycle.addObserver(LifecycleEventObserver { _, event ->
                if (event == Lifecycle.Event.ON_STOP) model.setPaused(true)
            })
            NinefoldTheme(model) {
                val nav = rememberNavController()
                NavHost(nav, startDestination = "home") {
                    composable("home") { HomeScreen(model, play = { nav.navigate("board") }, settings = { nav.navigate("settings") }) }
                    composable("board") { BoardScreen(model, home = { nav.popBackStack("home", false) }, settings = { nav.navigate("settings") }) }
                    composable("settings") { SettingsScreen(model, back = { nav.popBackStack() }) }
                }
            }
        }
    }
}

@Composable
fun NinefoldTheme(model: GameViewModel, content: @Composable () -> Unit) {
    val dark = when (model.settings.appearance) {
        "light" -> false
        "dark" -> true
        else -> isSystemInDarkTheme()
    }
    val density = when (model.settings.density) {
        "compact" -> DesignTokens.Density.Compact
        "relaxed" -> DesignTokens.Density.Relaxed
        else -> DesignTokens.Density.Standard
    }
    val tokens = DesignTokens(if (dark) DesignColorValues.dark else DesignColorValues.light, density)
    MaterialTheme(colorScheme = if (dark) DesignColorValues.darkScheme else DesignColorValues.lightScheme) {
        CompositionLocalProvider(LocalTokens provides tokens, content = content)
    }
}
