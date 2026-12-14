package com.omnisync

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Material3
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.omnisync.ui.dashboard.DashboardScreen
import com.omnisync.ui.accounts.AccountsScreen
import com.omnisync.ui.orders.OrdersScreen
import com.omnisync.ui.execution.ExecutionScreen
import com.omnisync.ui.risk.RiskScreen
import com.omnisync.ui.analytics.AnalyticsScreen
import com.omnisync.ui.settings.SettingsScreen
import com.omnisync.ui.theme.OMNISYNCTheme
import dagger.hilt.android.AndroidEntryPoint
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var viewModelFactory: androidx.lifecycle.ViewModelProvider.Factory

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            OMNISYNCTheme {
                val navController = rememberNavController()
                val startDestination = "dashboard"
                NavHost(navController, startDestination) {
                    composable("dashboard") {
                        DashboardScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                    composable("accounts") {
                        AccountsScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                    composable("orders") {
                        OrdersScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                    composable("execution") {
                        ExecutionScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                    composable("risk") {
                        RiskScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                    composable("analytics") {
                        AnalyticsScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                    composable("settings") {
                        SettingsScreen(
                            onNavigate = { route -> navController.navigate(route) },
                            viewModel = hiltViewModel(factory = viewModelFactory),
                        )
                    }
                }
            }
        }
    }
}