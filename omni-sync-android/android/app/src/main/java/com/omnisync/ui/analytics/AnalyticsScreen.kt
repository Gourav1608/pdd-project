package com.omnisync.ui.analytics

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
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
fun AnalyticsScreen(
    onNavigate: (String) -> Unit,
    viewModel: AnalyticsViewModel = viewModel(),
) {
    val metrics by viewModel.metrics.collectAsStateWithLifecycle(initialValue = AnalyticsMetrics())
    val isLoading by viewModel.isLoading.collectAsStateWithLifecycle(initialValue = true)

    Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // Time Range Selector
        TimeRangeSelector()

        if (isLoading) {
            androidx.compose.foundation.layout.Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center,
            ) {
                androidx.compose.material3.CircularProgressIndicator()
            }
        } else {
            // Key Metrics
            KeyMetricsCard(metrics = metrics)

            // Equity Curve (placeholder)
            EquityCurveCard()

            // Volume & P&L Distribution
            VolumeDistributionCard()
        }
    }
}

@Composable
fun TimeRangeSelector() {
    val timeRanges = listOf("7D", "30D", "90D", "ALL")
    var selectedRange by remember { mutableStateOf("30D") }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        timeRanges.forEach { range ->
            androidx.compose.material3.FilterChip(
                selected = selectedRange == range,
                onClick = { selectedRange = range },
                label = { Text(text = range) },
            )
        }
    }
}

@Composable
fun KeyMetricsCard(metrics: AnalyticsMetrics) {
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = "Key Metrics", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                MetricCard("Total Equity", "\$${String.format("%,.2f", metrics.totalEquity)}", Icons.Default.AttachMoney, MaterialTheme.colorScheme.primary)
                MetricCard("Total P&L", "\$${String.format("%,.2f", metrics.totalPnl)}", Icons.Default.TrendingUp, if (metrics.totalPnl >= 0) Color(0xFF10B981) else Color(0xFFEF4444))
                MetricCard("Win Rate", "${String.format("%.1f", metrics.winRate)}%", Icons.Default.TrendingUp, MaterialTheme.colorScheme.secondary)
                MetricCard("Sharpe Ratio", String.format("%.2f", metrics.sharpeRatio), Icons.Default.Analytics, MaterialTheme.colorScheme.tertiary),
            }
        }
    }
}

@Composable
fun EquityCurveCard() {
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(text = "Equity Curve", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                androidx.compose.material3.TextButton(
                    onClick = { /* expand chart */ },
                ) {
                    Text(text = "Expand")
                }
            }
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            // Placeholder for chart
            androidx.compose.foundation.layout.Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(200.dp)
                    .background(MaterialTheme.colorScheme.surfaceContainerHighest),
                contentAlignment = Alignment.Center,
            ) {
                Text(text = "Equity Curve Chart", color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
            }
        }
    }
}

@Composable
fun VolumeDistributionCard() {
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = "Volume & P&L Distribution", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(16.dp))
            // Placeholder for distribution charts
            androidx.compose.foundation.layout.Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(150.dp)
                    .background(MaterialTheme.colorScheme.surfaceContainerHighest),
                contentAlignment = Alignment.Center,
            ) {
                Text(text = "Volume & P&L Charts", color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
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

data class AnalyticsMetrics(
    val totalEquity: Double = 0.0,
    val totalPnl: Double = 0.0,
    val winRate: Double = 0.0,
    val sharpeRatio: Double = 0.0,
    val maxDrawdown: Double = 0.0,
    val profitFactor: Double = 0.0,
)

@AndroidEntryPoint
class AnalyticsViewModel @Inject constructor(
) : ViewModel() {

    val metrics = mutableStateOf(AnalyticsMetrics())
    val isLoading = mutableStateOf(false)
}