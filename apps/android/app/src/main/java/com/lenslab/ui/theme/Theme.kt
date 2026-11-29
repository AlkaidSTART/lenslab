package com.lenslab.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/**
 * Warm, low-fatigue palette derived from the capture and color specs.
 * Light and dark schemes are designed against WCAG AA (≥ 4.5:1 for body text).
 */
private val WarmEmber = Color(0xFFC95F30)
private val WarmSand = Color(0xFFF6EFE6)
private val WarmInk = Color(0xFF231F1A)
private val MutedOlive = Color(0xFF5A6246)

private val LightColors = lightColorScheme(
    primary = WarmEmber,
    onPrimary = Color.White,
    secondary = MutedOlive,
    background = WarmSand,
    onBackground = WarmInk,
    surface = Color(0xFFFDF8F2),
    onSurface = WarmInk,
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFE08A5C),
    onPrimary = Color(0xFF2B160A),
    secondary = Color(0xFFB8C29A),
    background = Color(0xFF191614),
    onBackground = Color(0xFFEDE6DD),
    surface = Color(0xFF221E1A),
    onSurface = Color(0xFFEDE6DD),
)

@Composable
fun LensLabTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = LensLabTypography,
        content = content,
    )
}
