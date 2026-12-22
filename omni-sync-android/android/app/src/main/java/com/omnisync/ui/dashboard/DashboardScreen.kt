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
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Sync
import androidx.compose.material.icons.filled.AttachMoney
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.omnisync.data.repository.AccountRepository
import com.omnisync.data.repository.KillSwitchRepository
import com.omnisync.ui.theme.Type
import androidx.navigation.compose.NavController

@Composable
fun DashboardScreen(
    onNavigate: (String) -> Unit,
    viewModel: DashboardViewModel = viewModel(),
) {
    val accounts by viewModel.accountsUiState.collectAsStateWithLifecycle(initialValue = emptyList())
    val killSwitchStatus by viewModel.killSwitchStatus.collectAsStateWithLifecycle(
        initialValue = com.omnisync.data.api.KillSwitchStatus(active = false)
    )

    val masterAccounts = accounts.filter { it.type.toString() == "MASTER" }
    val childAccounts = accounts.filter { it.type.toString() == "CHILD" }
    val activeChildren = childAccounts.filter { it.status.toString() == "ACTIVE" }

    val totalCapital = childAccounts.sumOf { it.capital.toDouble() }
    val totalPnl = childAccounts.sumOf { it.totalPnl.toDouble() }

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Card(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            colors = androidx.compose.material3.CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
            ),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
            ) {
                Text(text = "Kill Switch", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    val statusText = if (killSwitchStatus.active) "ACTIVE" else "INACTIVE"
                    val statusColor = if (killSwitchStatus.active) ActiveColor else InactiveColor
                    Text(text = statusText, fontSize = 16.sp, color = statusColor)
                }
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            items(listOf(
                StatCard("Master Accounts", masterAccounts.size.toString(), Icons.Default.People, MaterialTheme.colorScheme.primary),
                StatCard("Child Accounts", childAccounts.size.toString(), Icons.Default.AccountCircle, MaterialTheme.colorScheme.secondary),
                StatCard("Active Mirroring", activeChildren.size.toString(), Icons.Default.Sync, MaterialTheme.colorScheme.tertiary),
                StatCard("Total Capital", "\$${String.format("%,.0f", totalCapital)}", Icons.Default.AttachMoney, MaterialTheme.colorScheme.primary),
                StatCard("Total P&L", "\$${String.format("%,.2f", totalPnl)}", Icons.Default.TrendingUp, if (totalPnl >= 0) Color(0xFF10B981.toInt()) else Color(0xFFEF4444.toInt())),
            )) { statCard ->
                statCard
            }
        }
    }
}

@Composable
fun StatCard(
    title: String,
    value: String,
    icon: androidx.compose.material.icons.Icons.Default,
    color: Color,
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        colors = androidx.compose.material3.CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(imageVector = icon, contentDescription = null, tint = color, modifier = Modifier.size(24.dp))
                androidx.compose.foundation.layout.Spacer(modifier = Modifier.padding(end = 12.dp))
                Column {
                    Text(text = title, fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                    Text(text = value, fontSize = 20.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
                }
            }
        }
    }
}

private val ActiveColor = Color((0xFFEF4444).toInt())
private val InactiveColor = Color((0xFF10B981).toInt())