package com.hemtech.uttarakhand.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val HemTechPrimaryBlue = Color(0xFF1557B8)
val HemTechSecondaryOrange = Color(0xFFF58232)
val HemTechBackground = Color(0xFFF4F7FC)
val HemTechCardWhite = Color(0xFFFFFFFF)
val HemTechDarkNavy = Color(0xFF0F1E3D)
val HemTechMutedText = Color(0xFF526384)

private val HemTechLightColorScheme = lightColorScheme(
    primary = HemTechPrimaryBlue,
    onPrimary = Color.White,
    secondary = HemTechSecondaryOrange,
    onSecondary = Color.White,
    background = HemTechBackground,
    onBackground = HemTechDarkNavy,
    surface = HemTechCardWhite,
    onSurface = HemTechDarkNavy,
    surfaceVariant = Color(0xFFE9EFFA),
    onSurfaceVariant = HemTechMutedText
)

@Composable
fun HemTechTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = HemTechLightColorScheme,
        content = content
    )
}
