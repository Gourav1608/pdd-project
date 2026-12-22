package com.omnisync.ui.analytics

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.AttachMoney
import androidx.compose.material.icons.filled.Analytics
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
import com.omnisync.ui.theme.Type
import androidx.navigation.compose.NavController

@Composable
fun AnalyticsScreen(
    onNavigate: (String) -> Unit,
    viewModel: AnalyticsViewModel = viewModel(),
) {
    val metrics by viewModel.metrics.collectAsStateWithLifecycle(initialValue = AnalyticsViewModel.AnalyticsMetrics())
    val isLoading by viewModel.isLoading.collectAsStateWithLifecycle(initialValue = false)

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        if (isLoading) {
            Text(text = "Loading analytics...", fontSize = 18.sp, color = MaterialTheme.colorScheme.onSurface)
        } else {
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                MetricCard("Total Equity", "\$${String.format("%,.2f", metrics.totalEquity)}", Icons.Default.AttachMoney, MaterialTheme.colorScheme.primary)
                MetricCard("Total P&L", "\$${String.format("%,.2f", metrics.totalPnl)}", Icons.Default.TrendingUp, if (metrics.totalPnl >= 0) Color(0xFF10B981.toInt()) else Color(0xFFEF4444.toInt()))
            }
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                MetricCard("Win Rate", "${String.format("%.1f", metrics.winRate)}%", Icons.Default.TrendingUp, MaterialTheme.colorScheme.secondary)
                MetricCard("Sharpe Ratio", String.format("%.2f", metrics.sharpeRatio), Icons.Default.Analytics, MaterialTheme.colorScheme.tertiary)
            }
        }
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    icon: androidx.compose.material.icons.Icons.Default,
    color: Color,
) {
    androidx.compose.material3.Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        colors = androidx.compose.material3.CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Icon(imageVector = icon, contentDescription = null, tint = color, modifier = Modifier.size(24.dp))
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.padding(top = 8.dp))
            Text(text = value, fontSize = 20.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
            Text(text = title, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
        }
    }
}