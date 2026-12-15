package com.omnisync

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.omnisync.data.api.AccountDto
import com.omnisync.data.api.ApiClient
import com.omnisync.ui.theme.OMNISYNCTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { OMNISYNCTheme { OmniSyncApp() } }
    }
}

private enum class AppTab(val title: String, val icon: ImageVector) {
    DASHBOARD("Home", Icons.Default.Dashboard),
    ACCOUNTS("Accounts", Icons.Default.People),
    ORDERS("Orders", Icons.Default.ShoppingCart),
    RISK("Risk", Icons.Default.Shield),
    ANALYTICS("Analytics", Icons.Default.BarChart),
    SETTINGS("Settings", Icons.Default.Settings),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun OmniSyncApp() {
    var selectedTab by remember { mutableStateOf(AppTab.DASHBOARD) }

    Scaffold(
        topBar = { TopAppBar(title = { Text("OMNI-SYNC") }) },
        bottomBar = {
            NavigationBar {
                AppTab.entries.forEach { tab ->
                    NavigationBarItem(
                        selected = selectedTab == tab,
                        onClick = { selectedTab = tab },
                        icon = { Icon(tab.icon, contentDescription = tab.title) },
                        label = { Text(tab.title, fontSize = 10.sp) },
                    )
                }
            }
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            when (selectedTab) {
                AppTab.DASHBOARD -> DashboardScreen()
                AppTab.ACCOUNTS -> AccountsScreen()
                AppTab.ORDERS -> PlaceholderScreen("Orders", "Orders will appear here when the API is configured.")
                AppTab.RISK -> PlaceholderScreen("Risk & Kill Switch", "Risk controls will connect to the shared API.")
                AppTab.ANALYTICS -> PlaceholderScreen("Analytics", "Analytics will appear after trade data is available.")
                AppTab.SETTINGS -> PlaceholderScreen("Settings", "App settings")
            }
        }
    }
}

@Composable
private fun DashboardScreen() {
    var apiStatus by remember { mutableStateOf("Checking backend…") }
    var accountCount by remember { mutableStateOf<Int?>(null) }

    LaunchedEffect(Unit) {
        try {
            val health = ApiClient.api.health()
            apiStatus = if (health.isSuccessful) {
                health.body()?.status ?: "Backend returned no status"
            } else {
                "Backend HTTP ${health.code()}"
            }
        } catch (error: Exception) {
            apiStatus = "Backend unavailable: ${error.message ?: "connection error"}"
        }

        try {
            val accounts = ApiClient.api.getAccounts(page = 1, limit = 1)
            if (accounts.isSuccessful) accountCount = accounts.body()?.pagination?.total
        } catch (_: Exception) {
            accountCount = null
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text("Trading overview", style = MaterialTheme.typography.headlineSmall)
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHighest)) {
            Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Backend status", style = MaterialTheme.typography.titleMedium)
                Text(apiStatus, style = MaterialTheme.typography.bodyMedium)
            }
        }
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHighest)) {
            Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Accounts", style = MaterialTheme.typography.titleMedium)
                Text(accountCount?.toString() ?: "Unavailable", style = MaterialTheme.typography.headlineMedium)
            }
        }
        Text(
            "Simulation mode is the only supported mode in this prototype. Live trading is not enabled.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.error,
        )
    }
}

@Composable
private fun AccountsScreen() {
    var accounts by remember { mutableStateOf<List<AccountDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    suspend fun refresh() {
        loading = true
        errorMessage = null
        try {
            val response = ApiClient.api.getAccounts(page = 1, limit = 100)
            if (response.isSuccessful) {
                val body = response.body()
                accounts = body?.data.orEmpty()
                if (body?.success == false) errorMessage = body.error ?: "Could not load accounts"
            } else {
                errorMessage = "Backend returned HTTP ${response.code()}"
            }
        } catch (error: Exception) {
            errorMessage = error.message ?: "Could not connect to backend"
        } finally {
            loading = false
        }
    }

    LaunchedEffect(Unit) { refresh() }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("Accounts", style = MaterialTheme.typography.headlineSmall)
            androidx.compose.material3.IconButton(onClick = { scope.launch { refresh() } }) {
                Icon(Icons.Default.Refresh, contentDescription = "Refresh accounts")
            }
        }

        if (loading) {
            CircularProgressIndicator()
        } else if (errorMessage != null) {
            Text(errorMessage!!, color = MaterialTheme.colorScheme.error)
        } else if (accounts.isEmpty()) {
            Text("No accounts yet.", style = MaterialTheme.typography.bodyMedium)
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(accounts, key = { it.id }) { account -> AccountCard(account) }
            }
        }
    }
}

@Composable
private fun AccountCard(account: AccountDto) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHighest)) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(account.name, style = MaterialTheme.typography.titleMedium)
            Text("${account.accountId} • ${account.type} • ${account.status}", style = MaterialTheme.typography.bodySmall)
            Text("${account.currency} ${"%,.2f".format(account.capital)}", style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
private fun PlaceholderScreen(title: String, message: String) {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(title, style = MaterialTheme.typography.headlineSmall)
        Text(message, style = MaterialTheme.typography.bodyMedium)
    }
}
