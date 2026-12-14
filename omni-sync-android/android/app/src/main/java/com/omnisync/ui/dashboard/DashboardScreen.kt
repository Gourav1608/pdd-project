package com.omnisync.ui.dashboard

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.omnisync.data.repository.AccountRepository
import com.omnisync.data.repository.KillSwitchRepository
import com.omnisync.ui.theme.OMNISYNCColors
import com.omnisync.ui.theme.Type
import dagger.hilt.android.AndroidEntryPoint
import dagger.hilt.android.scopedToActivity
import kotlinx.coroutines.flow.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavController
import com.omnisync.ui.theme.MaterialTheme
import com.omnisync.ui.theme.Type
import dagger.hilt.android.AndroidEntryPoint
import dagger.hilt.android.AndroidEntryPoint
import dagger.hilt.android.AndroidEntryPoint
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectAsStateWithLifecycle
import kotlinx.coroutines.flow.collectAsStateWithLifecycle
import kotlinx.coroutines.flow.collectAsStateWithLifecycle
import kotlinx.coroutines.flow.collectAsStateWithLifecycle

@AndroidEntryPoint
class DashboardViewModel @Inject constructor(
    private val accountRepository: AccountRepository,
    private val killSwitchRepository: KillSwitchRepository,
) : ViewModel() {

    val accountsUiState = accountRepository.getAccounts(page = 1, limit = 5)
        .fold(
            onSuccess = { it.data },
            onFailure = { emptyList() }
        )

    val killSwitchStatus = killSwitchRepository.getStatus()
        .fold(
            onSuccess = { it },
            onFailure = { com.omnisync.data.api.KillSwitchStatus(active = false) }
        )
}

@Composable
fun DashboardScreen(
    onNavigate: (String) -> Unit,
    viewModel: DashboardViewModel = viewModel(),
) {
    val accounts by viewModel.accountsUiState.collectAsStateWithLifecycle(initialValue = emptyList())
    val killSwitchStatus by viewModel.killSwitchStatus.collectAsStateWithLifecycle(
        initialValue = com.omnisync.data.api.KillSwitchStatus(active = false)
    )

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        // Header with kill switch status
        KillSwitchStatusCard(status = killSwitchStatus)

        // Stats Grid
        StatsGrid(accounts = viewModel.accountsUiState)

        // Quick Actions
        QuickActionsCard(onNavigate = onNavigate)

        // Recent Activity
        RecentActivityCard()
    }
}

@Composable
fun KillSwitchStatusCard(status: com.omnisync.data.api.KillSwitchStatus) {
    val isActive = status.active
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = if (isActive) MaterialTheme.colorScheme.errorContainer
            else MaterialTheme.colorScheme.primaryContainer,
        ),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text(
                    text = if (isActive) "KILL SWITCH ACTIVE" else "SYSTEM OPERATIONAL",
                    fontSize = 18.sp,
                    fontWeight = androidx.compose.ui.text.font.FontWeight.Bold,
                    color = if (isActive) MaterialTheme.colorScheme.onErrorContainer
                    else MaterialTheme.colorScheme.onPrimaryContainer,
                )
                Text(
                    text = if (isActive) {
                        "Activated by ${status.lastTriggeredBy ?: "unknown"} at ${status.lastTriggeredAt?.substring(0, 16) ?: "unknown"}"
                    } else {
                        "All mirroring systems are running normally"
                    },
                    fontSize = 14.sp,
                    color = if (isActive) MaterialTheme.colorScheme.onErrorContainer.copy(alpha = 0.8f)
                    else MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f),
                )
            }
        }
    }
}

@Composable
fun StatsGrid(accounts: List<com.omnisync.data.api.Account>) {
    val masterAccounts = accounts.filter { it.type.name == "MASTER" }
    val childAccounts = accounts.filter { it.type.name == "CHILD" }
    val activeChildren = childAccounts.filter { it.status.name == "ACTIVE" && it.mirrorConfig.isEnabled }
    val totalCapital = childAccounts.sumOf { it.capital }
    val totalPnl = childAccounts.sumOf { it.totalPnl }

    LazyColumn(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp),
    ) {
        items(listOf(
            StatCard("Master Accounts", masterAccounts.size.toString(), Icons.Default.People, MaterialTheme.colorScheme.primary),
            StatCard("Child Accounts", childAccounts.size.toString(), Icons.Default.AccountCircle, MaterialTheme.colorScheme.secondary),
            StatCard("Active Mirroring", activeChildren.size.toString(), Icons.Default.Sync, MaterialTheme.colorScheme.tertiary),
            StatCard("Total Capital", "\$${String.format("%,.0f", totalCapital)}", Icons.Default.AttachMoney, MaterialTheme.colorScheme.primary),
            StatCard("Total P&L", "\$${String.format("%,.2f", totalPnl)}", Icons.Default.TrendingUp, if (totalPnl >= 0) Color(0xFF10B981) else Color(0xFFEF4444)),
        ) { stat ->
            stat
        }
    }
}

@Composable
fun StatCard(
    title: String,
    value: String,
    icon: androidx.compose.material.icons.Icons.Outlined,
    color: Color,
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            androidx.compose.material3.Icon(
                imageVector = icon,
                contentDescription = null,
                tint = color,
                modifier = Modifier.size(24.dp),
            )
            Column {
                Text(text = title, fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                Text(text = value, fontSize = 20.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            }
        }
    }
}

@Composable
fun QuickActionsCard(onNavigate: (String) -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
        ) {
            Text(text = "Quick Actions", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                QuickActionButton("Place Order", Icons.Default.AddShoppingCart, MaterialTheme.colorScheme.primary) {
                    onNavigate("orders")
                }
                QuickActionButton("Manage Accounts", Icons.Default.AccountCircle, MaterialTheme.colorScheme.secondary) {
                    onNavigate("accounts")
                }
                QuickActionButton("View Analytics", Icons.Default.Analytics, MaterialTheme.colorScheme.tertiary) {
                    onNavigate("analytics")
                }
            }
        }
    }
}

@Composable
fun QuickActionButton(
    text: String,
    icon: androidx.compose.material.icons.Icons.Outlined,
    color: Color,
    onClick: () -> Unit,
) {
    androidx.compose.material3.Button(
        onClick = onClick,
        modifier = Modifier
            .fillMaxWidth()
            .weight(1f)
            .padding(vertical = 8.dp),
        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = color.copy(alpha = 0.1f),
            contentColor = color,
        ),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(imageVector = icon, contentDescription = null, modifier = Modifier.size(20.dp))
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(8.dp))
            Text(text = text, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
        }
    }
}

@Composable
fun RecentActivityCard() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = "Recent Activity", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            // Placeholder for recent orders/trades
            Text(text = "No recent activity", color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
        }
    }
}

@Composable
fun RecentActivityItem(
    symbol: String,
    side: String,
    quantity: Double,
    price: Double,
    status: String,
    time: String,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column {
            Text(text = symbol, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            Text(text = "$side • $quantity @ $price", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
        }
        Column(horizontalAlignment = Alignment.End) {
            Text(text = status, fontSize = 12.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium, color = when (status) {
                "FILLED" -> Color(0xFF10B981)
                "REJECTED" -> Color(0xFFEF4444)
                "PENDING" -> Color(0xFFF59E0B)
                else -> MaterialTheme.colorScheme.onSurface
            })
            Text(text = time, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
        }
    }
}