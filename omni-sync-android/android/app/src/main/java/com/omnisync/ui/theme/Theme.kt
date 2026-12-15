package com.omnisync.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val OmniSyncColors = lightColorScheme(
    primary = Color(0xFF4F46E5),
    secondary = Color(0xFF0891B2),
    tertiary = Color(0xFFF59E0B),
    error = Color(0xFFEF4444),
    background = Color(0xFFFAFAFA),
    surface = Color.White,
    onSurface = Color(0xFF1F2937),
)

@Composable
fun OMNISYNCTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = OmniSyncColors,
        content = content,
    )
}
