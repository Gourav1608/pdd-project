package com.omnisync.ui.execution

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
import com.omnisync.data.repository.OrderRepository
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
fun ExecutionScreen(
    onNavigate: (String) -> Unit,
    viewModel: ExecutionViewModel = viewModel(),
) {
    val orders by viewModel.executions.collectAsStateWithLifecycle(initialValue = emptyList())
    val isLoading by viewModel.isLoading.collectAsStateWithLifecycle(initialValue = true)

    Column(modifier = Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(text = "Execution Feed", fontSize = 24.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                androidx.compose.material3.IconButton(
                    onClick = { /* toggle pause */ },
                    containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                ) {
                    Icon(imageVector = Icons.Default.Pause, contentDescription = "Pause")
                }
                androidx.compose.material3.IconButton(
                    onClick = { /* refresh */ },
                    containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
                ) {
                    Icon(imageVector = Icons.Default.Refresh, contentDescription = "Refresh")
                }
            }
        }

        if (isLoading) {
            androidx.compose.foundation.layout.Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center,
            ) {
                androidx.compose.material3.CircularProgressIndicator()
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                items(orders) { order ->
                    ExecutionCard(order = order)
                }
            }
        }
    }
}

@Composable
fun ExecutionCard(order: com.omnisync.data.local.entity.OrderEntity) {
    val sideColor = if (order.side == "BUY") Color(0xFF10B981) else Color(0xFFEF4444)
    val statusColor = when (order.status) {
        "FILLED" -> Color(0xFF10B981)
        "REJECTED" -> Color(0xFFEF4444)
        "PENDING" -> Color(0xFFF59E0B)
        "CANCELLED" -> Color.Gray
        else -> Color.Gray
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(text = order.symbol, fontSize = 16.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                        androidx.compose.material3.Badge(
                            badgeContent = { Text(text = order.side, fontSize = 10.sp) },
                            colors = androidx.compose.material3.BadgeDefaults.badgeColors(
                                containerColor = if (order.side == "BUY") Color(0xFF10B981) else Color(0xFFEF4444),
                                contentColor = Color.White,
                            ),
                        )
                        androidx.compose.material3.Badge(
                            badgeContent = { Text(text = order.type, fontSize = 10.sp) },
                            colors = androidx.compose.material3.BadgeDefaults.badgeColors(
                                containerColor = MaterialTheme.colorScheme.primaryContainer,
                                contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                            ),
                        )
                    }
                    Text(text = "Qty: ${order.childQuantity}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                    Text(text = "Price: ${order.childPrice ?: order.masterPrice}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                }
                Column(horizontalAlignment = Alignment.End) {
                    androidx.compose.material3.Badge(
                        badgeContent = { Text(text = order.status, fontSize = 10.sp) },
                        colors = androidx.compose.material3.BadgeDefaults.badgeColors(
                            containerColor = when (order.status) {
                                "FILLED" -> Color(0xFF10B981)
                                "REJECTED" -> Color(0xFFEF4444)
                                "PENDING" -> Color(0xFFF59E0B)
                                "CANCELLED" -> Color.Gray
                                else -> Color.Gray
                            },
                            contentColor = Color.White,
                        ),
                    )
                    Text(text = order.mirrorMode, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                    if (order.slippagePips != null) {
                        Text(text = "Slippage: ${order.slippagePips} pips", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                    }
                }
            }
        }
    }
}

@AndroidEntryPoint
class ExecutionViewModel @Inject constructor(
    private val orderRepository: OrderRepository,
) : ViewModel() {

    val executions = orderRepository.getCachedOrders()
    val isLoading = mutableStateOf(true)
}