package com.hemtech.uttarakhand.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccountBalanceWallet
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.LiveTv
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Quiz
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.hemtech.uttarakhand.ui.screens.CourseListScreen
import com.hemtech.uttarakhand.ui.screens.FeesScreen
import com.hemtech.uttarakhand.ui.screens.HomeDashboardScreen
import com.hemtech.uttarakhand.ui.screens.LiveClassesScreen
import com.hemtech.uttarakhand.ui.screens.OnlineTestsScreen
import com.hemtech.uttarakhand.ui.screens.ProfileScreen
import com.hemtech.uttarakhand.ui.screens.RegistrationScreen
import com.hemtech.uttarakhand.ui.screens.SubjectsScreen
import com.hemtech.uttarakhand.ui.theme.HemTechPrimaryBlue
import com.hemtech.uttarakhand.ui.theme.HemTechSecondaryOrange
import com.hemtech.uttarakhand.ui.viewmodel.HemTechViewModel

sealed class HemTechRoute(val route: String, val labelHi: String, val labelEn: String) {
    data object Home : HemTechRoute("home", "होम", "Home")
    data object Classes : HemTechRoute("classes", "कक्षाएं", "Classes")
    data object Tests : HemTechRoute("tests", "टेस्ट", "Tests")
    data object Fees : HemTechRoute("fees", "शुल्क", "Fees")
    data object Profile : HemTechRoute("profile", "प्रोफ़ाइल", "Profile")
    data object Subjects : HemTechRoute("subjects", "विषय", "Subjects")
    data object Courses : HemTechRoute("courses", "कोर्स", "Courses")
    data object Registration : HemTechRoute("registration", "पंजीकरण", "Register")
}

@Composable
fun HemTechNavGraph(viewModel: HemTechViewModel = viewModel()) {
    val navController = rememberNavController()
    val uiState by viewModel.uiState.collectAsState()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route

    val bottomItems = listOf(
        Triple(HemTechRoute.Home, Icons.Rounded.Home, "Home"),
        Triple(HemTechRoute.Classes, Icons.Rounded.LiveTv, "Classes"),
        Triple(HemTechRoute.Tests, Icons.Rounded.Quiz, "Tests"),
        Triple(HemTechRoute.Fees, Icons.Rounded.AccountBalanceWallet, "Fees"),
        Triple(HemTechRoute.Profile, Icons.Rounded.Person, "Profile")
    )

    Scaffold(
        bottomBar = {
            NavigationBar(containerColor = Color.White) {
                bottomItems.forEach { (dest, icon, _) ->
                    val selected = currentRoute == dest.route
                    NavigationBarItem(
                        selected = selected,
                        onClick = {
                            navController.navigate(dest.route) {
                                launchSingleTop = true
                            }
                        },
                        icon = { Icon(icon, contentDescription = dest.labelEn) },
                        label = {
                            Text(if (uiState.language == "hi") dest.labelHi else dest.labelEn)
                        },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HemTechSecondaryOrange,
                            selectedTextColor = HemTechPrimaryBlue,
                            indicatorColor = Color(0xFFFFEFE3)
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = HemTechRoute.Home.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(HemTechRoute.Home.route) {
                HomeDashboardScreen(
                    uiState = uiState,
                    onToggleLanguage = viewModel::toggleLanguage,
                    onSearchChange = viewModel::updateSearch,
                    onNavigate = { route -> navController.navigate(route) }
                )
            }
            composable(HemTechRoute.Subjects.route) {
                SubjectsScreen(uiState = uiState, onBack = { navController.popBackStack() })
            }
            composable(HemTechRoute.Courses.route) {
                CourseListScreen(uiState = uiState, onBack = { navController.popBackStack() })
            }
            composable(HemTechRoute.Registration.route) {
                RegistrationScreen(onBack = { navController.popBackStack() })
            }
            composable(HemTechRoute.Classes.route) {
                LiveClassesScreen(uiState = uiState)
            }
            composable(HemTechRoute.Tests.route) {
                OnlineTestsScreen(uiState = uiState)
            }
            composable(HemTechRoute.Fees.route) {
                FeesScreen(uiState = uiState)
            }
            composable(HemTechRoute.Profile.route) {
                ProfileScreen(uiState = uiState)
            }
        }
    }
}
