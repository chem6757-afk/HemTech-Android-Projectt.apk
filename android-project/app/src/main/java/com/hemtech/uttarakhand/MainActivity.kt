package com.hemtech.uttarakhand

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.hemtech.uttarakhand.ui.navigation.HemTechNavGraph
import com.hemtech.uttarakhand.ui.theme.HemTechTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            HemTechTheme {
                HemTechNavGraph()
            }
        }
    }
}
