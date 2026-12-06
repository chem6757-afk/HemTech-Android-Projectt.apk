package com.hemtech.uttarakhand.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.hemtech.uttarakhand.ui.navigation.HemTechRoute
import com.hemtech.uttarakhand.ui.theme.HemTechBackground
import com.hemtech.uttarakhand.ui.theme.HemTechDarkNavy
import com.hemtech.uttarakhand.ui.theme.HemTechPrimaryBlue
import com.hemtech.uttarakhand.ui.theme.HemTechSecondaryOrange
import com.hemtech.uttarakhand.ui.viewmodel.HemTechUiState

private data class DashboardModule(
    val id: String,
    val titleHi: String,
    val titleEn: String,
    val route: String
)

@Composable
fun HomeDashboardScreen(
    uiState: HemTechUiState,
    onToggleLanguage: () -> Unit,
    onSearchChange: (String) -> Unit,
    onNavigate: (String) -> Unit
) {
    val modules = listOf(
        DashboardModule("subjects", "विषय", "Subject", HemTechRoute.Subjects.route),
        DashboardModule("reg", "छात्र पंजीकरण", "Registration", HemTechRoute.Registration.route),
        DashboardModule("courses", "कोर्स प्रकार", "Course Types", HemTechRoute.Courses.route),
        DashboardModule("fees", "शुल्क एवं भुगतान", "Fees", HemTechRoute.Fees.route),
        DashboardModule("live", "लाइव कक्षाएं", "Live Classes", HemTechRoute.Classes.route),
        DashboardModule("tests", "ऑनलाइन टेस्ट", "Online Test", HemTechRoute.Tests.route),
        DashboardModule("pdf", "PDF नोट्स", "PDF Notes", HemTechRoute.Subjects.route),
        DashboardModule("study", "अध्ययन सामग्री", "Study Materials", HemTechRoute.Subjects.route),
        DashboardModule("ca", "समसामयिकी", "Current Affairs", HemTechRoute.Tests.route),
        DashboardModule("pyq", "पूर्व प्रश्न पत्र", "Previous Papers", HemTechRoute.Tests.route),
        DashboardModule("results", "परिणाम", "Results", HemTechRoute.Tests.route),
        DashboardModule("profile", "छात्र प्रोफ़ाइल", "Student Profile", HemTechRoute.Profile.route),
        DashboardModule("attendance", "उपस्थिति", "Attendance", HemTechRoute.Profile.route),
        DashboardModule("announce", "घोषणाएं", "Announcements", HemTechRoute.Classes.route),
        DashboardModule("contact", "संपर्क करें", "Contact Us", HemTechRoute.Profile.route)
    ).filter {
        uiState.searchQuery.isBlank() ||
            it.titleHi.contains(uiState.searchQuery, ignoreCase = true) ||
            it.titleEn.contains(uiState.searchQuery, ignoreCase = true)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(HemTechBackground)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    HemTechPrimaryBlue,
                    RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp)
                )
                .padding(horizontal = 20.dp, vertical = 18.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("HemTech", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    Text(
                        if (uiState.language == "hi") "आपकी सफलता, हमारा संकल्प।" else "Your Success, Our Mission.",
                        color = Color(0xFFDCE8FF),
                        fontSize = 12.sp
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    TextButton(onClick = onToggleLanguage) {
                        Text(
                            if (uiState.language == "hi") "EN" else "हिन्दी",
                            color = HemTechSecondaryOrange,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    IconButton(onClick = { onNavigate(HemTechRoute.Classes.route) }) {
                        Icon(Icons.Rounded.Notifications, contentDescription = "Notifications", tint = Color.White)
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            Text(
                text = if (uiState.language == "hi") {
                    "स्वागत है, ${uiState.student?.fullName ?: "विद्यार्थी"}"
                } else {
                    "Welcome, ${uiState.student?.fullName ?: "Student"}"
                },
                color = Color.White,
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = uiState.searchQuery,
                onValueChange = onSearchChange,
                placeholder = {
                    Text(if (uiState.language == "hi") "विषय, कोर्स या नोट्स खोजें..." else "Search subjects, courses, notes...")
                },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color.White,
                    unfocusedContainerColor = Color.White
                ),
                modifier = Modifier.fillMaxWidth()
            )
        }

        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = 110.dp),
            contentPadding = PaddingValues(16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(modules, key = { it.id }) { mod ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onNavigate(mod.route) }
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        horizontalAlignment = Alignment.Start
                    ) {
                        Text(
                            text = if (uiState.language == "hi") mod.titleHi else mod.titleEn,
                            color = HemTechDarkNavy,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = if (uiState.language == "hi") mod.titleEn else mod.titleHi,
                            color = Color(0xFF64748B),
                            fontSize = 11.sp
                        )
                    }
                }
            }
        }
    }
}
