package com.omnisync.ui.risk

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgeDefaults
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.omnisync.data.repository.KillSwitchRepository
import dagger.hilt.android.AndroidEntryPoint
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

@Composable
fun RiskScreen(
    onNavigate: (String) -> Unit,
    viewModel: RiskViewModel = viewModel(),
) {
    val killSwitchStatus by viewModel.killSwitchStatus.collectAsStateWithLifecycle(
        initialValue = com.omnisync.data.api.KillSwitchStatus(active = false)
    )
    val isLoading by viewModel.isLoading.collectAsStateWithLifecycle(initialValue = true)

    Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // Kill Switch Status Card
        KillSwitchStatusCard(status = killSwitchStatus, onTrigger = {
            // Show trigger dialog
        }, onReset = {
            viewModel.resetKillSwitch()
        })

        if (isLoading) {
            androidx.compose.foundation.layout.Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center,
            ) {
                androidx.compose.material3.CircularProgressIndicator()
            }
        } else {
            // Risk Metrics Grid
            RiskMetricsGrid()

            // Kill Switch History
            KillSwitchHistoryCard()
        }
    }
}

@Composable
fun KillSwitchStatusCard(
    status: com.omnisync.data.api.KillSwitchStatus,
    onTrigger: () -> Unit,
    onReset: () -> Unit,
) {
    val isActive = status.active
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = if (isActive) MaterialTheme.colorScheme.errorContainer
            else MaterialTheme.colorScheme.primaryContainer,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column {
                            Text(
                                text = if (isActive) "KILL SWITCH ACTIVE" else "SYSTEM OPERATIONAL",
                                fontSize = 20.sp,
                                fontWeight = androidx.compose.ui.text.font.FontWeight.Bold,
                                color = if (isActive) MaterialTheme.colorScheme.onErrorContainer
                                else MaterialTheme.colorScheme.onPrimaryContainer,
                            )
                            Text(
                                text = if (isActive) {
                                    "Activated by ${status.lastTriggeredBy ?: "unknown"}"
                                } else {
                                    "All mirroring systems are running normally"
                                },
                                fontSize = 14.sp,
                                color = if (isActive) MaterialTheme.colorScheme.onErrorContainer.copy(alpha = 0.8f)
                                else MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f),
                            )
                        }
                    }
                    if (isActive) {
                        androidx.compose.material3.Badge(
                            badgeContent = { Text(text = "ACTIVE", fontSize = 12.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold) },
                            colors = BadgeDefaults.badgeColors(
                                containerColor = MaterialTheme.colorScheme.error,
                                contentColor = MaterialTheme.colorScheme.onError,
                            ),
                        )
                    } else {
                        androidx.compose.material3.Badge(
                            badgeContent = { Text(text = "OPERATIONAL", fontSize = 12.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold) },
                            colors = BadgeDefaults.badgeColors(
                                containerColor = MaterialTheme.colorScheme.primary,
                                contentColor = MaterialTheme.colorScheme.onPrimary,
                            ),
                        )
                    }
                }
            }

            if (isActive) {
                androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(top = 16.dp))
                Button(
                    onClick = onReset,
                    colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = MaterialTheme.colorScheme.onPrimary,
                    ),
                ) {
                    Text(text = "Reset Kill Switch")
                }
            } else {
                androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(top = 16.dp))
                Button(
                    onClick = onTrigger,
                    colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.error,
                        contentColor = MaterialTheme.colorScheme.onError,
                    ),
                ) {
                    Text(text = "Activate Kill Switch")
                }
            }
        }
    }
}

@Composable
fun RiskMetricsGrid() {
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = "Risk Metrics", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                MetricCard("Total Child Capital", "\$0.00", Icons.Default.AttachMoney, MaterialTheme.colorScheme.primary)
                MetricCard("Active Mirroring", "0 / 0", Icons.Default.Sync, MaterialTheme.colorScheme.secondary)
                MetricCard("Total Margin", "\$0.00", Icons.Default.Payments, MaterialTheme.colorScheme.tertiary)
                MetricCard("Avg Margin Usage", "0%", Icons.Default.PieChart, MaterialTheme.colorScheme.tertiary),
            }
        }
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    icon: androidx.compose.material.icons.Icons.Outlined,
    color: Color,
) {
    androidx.compose.material3.Card(
        modifier = Modifier
            .fillMaxWidth()
            .weight(1f)
            .padding(vertical = 4.dp),
        colors = androidx.compose.material3.CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(imageVector = icon, contentDescription = null, tint = color, modifier = Modifier.size(24.dp))
            Column {
                Text(text = title, fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                Text(text = value, fontSize = 20.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            }
        }
    }
}

@Composable
fun KillSwitchHistoryCard() {
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = "Kill Switch History", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            Text(text = "No kill switch events recorded.", color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
        }
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    icon: androidx.compose.material.icons.Icons.Outlined,
    color: Color,
) {
    androidx.compose.material3.Card(
        modifier = Modifier
            .fillMaxWidth()
            .weight(1f)
            .padding(vertical = 4.dp),
        colors = androidx.compose.material3.CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(imageVector = icon, contentDescription = null, tint = color, modifier = Modifier.size(24.dp))
            Column {
                Text(text = title, fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                Text(text = value, fontSize = 20.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            }
        }
    }
}

@AndroidEntryPoint
class RiskViewModel @Inject constructor(
    private val killSwitchRepository: KillSwitchRepository,
) : ViewModel() {

    val killSwitchStatus = killSwitchRepository.getStatus()
    val isLoading = mutableStateOf(true)

    fun resetKillSwitch() {
        // Implement reset
    }
}