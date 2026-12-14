package com.omnisync.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF6C63FF),
    primaryContainer = Color(0xFF4F46E5),
    secondary = Color(0xFF06B6D4),
    secondaryContainer = Color(0xFF0891B2),
    tertiary = Color(0xFFF59E0B),
    surface = Color(0xFF1E1E2E),
    surfaceContainerHighest = Color(0xFF2A2A3E),
    onPrimary = Color.White,
    onSecondary = Color.White,
    onSurface = Color.White,
)

private val LightColorScheme = lightColorScheme(
    primary = Color(0xFF4F46E5),
    primaryContainer = Color(0xFFE0E7FF),
    secondary = Color(0xFF0891B2),
    secondaryContainer = Color(0xFFCFFAFE),
    tertiary = Color(0xFFF59E0B),
    surface = Color(0xFFFFFFFF),
    surfaceContainerHighest = Color(0xFFF3F4F6),
    onPrimary = Color.White,
    onSecondary = Color.White,
    onSurface = Color(0xFF1F2937),
)

@Composable
fun OMNISYNCTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        shapes = Shapes,
        content = content,
    )
}

object Typography {
    val displayLarge = androidx.compose.material3.Typography.default.displayLarge
    val displayMedium = androidx.compose.material3.Typography.default.displayMedium
    val displaySmall = androidx.compose.material3.Typography.default.displaySmall
    val headlineLarge = androidx.compose.material3.Typography.default.headlineLarge
    val headlineMedium = androidx.compose.material3.Typography.default.headlineMedium
    val headlineSmall = androidx.compose.material3.Typography.default.headlineSmall
    val titleLarge = androidx.compose.material3.Typography.default.titleLarge
    val titleMedium = androidx.compose.material3.Typography.default.titleMedium
    val titleSmall = androidx.compose.material3.Typography.default.titleSmall
    val bodyLarge = androidx.compose.material3.Typography.default.bodyLarge
    val bodyMedium = androidx.compose.material3.Typography.default.bodyMedium
    val bodySmall = androidx.compose.material3.Typography.default.bodySmall
    val labelLarge = androidx.compose.material3.Typography.default.labelLarge
    val labelMedium = androidx.compose.material3.Typography.default.labelMedium
    val labelSmall = androidx.compose.material3.Typography.default.labelSmall
}

object Shapes {
    val extraSmall = androidx.compose.material3.Shapes.default.extraSmall
    val small = androidx.compose.material3.Shapes.default.small
    val medium = androidx.compose.material3.Shapes.default.medium
    val large = androidx.compose.material3.Shapes.default.large
    val extraLarge = androidx.compose.material3.Shapes.default.extraLarge
}