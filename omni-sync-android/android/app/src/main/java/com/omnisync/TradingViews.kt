package com.omnisync

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.omnisync.data.api.*
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

@Composable
private fun Heading(title: String, busy: Boolean, reload: () -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween) {
        Text(title, style = MaterialTheme.typography.headlineSmall)
        TextButton(onClick = reload, enabled = !busy) { Text("Refresh") }
    }
}

@Composable
private fun Metric(label: String, value: String) {
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label)
            Text(value, style = MaterialTheme.typography.titleMedium)
        }
    }
}

@Composable
fun OrderHistory(analytics: Boolean) {
    val prefs = LocalContext.current.getSharedPreferences("display", 0)
    val size = prefs.getInt("pageSize", 20)
    val showPrices = prefs.getBoolean("prices", true)
    var page by remember(analytics) { mutableStateOf(1) }
    var filter by remember(analytics) { mutableStateOf("All") }
    var refresh by remember { mutableStateOf(0) }
    var result by remember { mutableStateOf<OrderPage?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(analytics, page, filter, refresh) {
        result = null
        error = null
        try {
            val response = ApiClient.api.orders(page, if (analytics) 100 else size,
                filter.takeUnless { it == "All" }?.lowercase())
            check(response.success)
            result = response
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            error = "Could not load orders. Check the connection and refresh."
        }
    }
    val data = result
    val busy = data == null && error == null
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Heading(if (analytics) "Analytics" else "Orders", busy) { refresh++ } }
        if (!analytics) item {
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                for (option in listOf("All", "Filled", "Rejected", "Pending", "Cancelled")) {
                    FilterChip(selected = option == filter, onClick = { filter = option; page = 1 },
                        label = { Text(option) })
                }
            }
        }
        if (busy) item { LinearProgressIndicator(Modifier.fillMaxWidth()) }
        error?.let { item { Text(it, color = MaterialTheme.colorScheme.error) } }
        if (data != null) {
            val rows = data.data
            if (analytics) {
                val filled = rows.count { it.status == "filled" }
                item { Text("Latest ${rows.size} of ${data.pagination.total} simulation orders") }
                item { Metric("Filled", filled.toString()) }
                item { Metric("Rejected", rows.count { it.status == "rejected" }.toString()) }
                item { Metric("Fill rate", if (rows.isEmpty()) "No data" else "%.1f%%".format(100.0 * filled / rows.size)) }
                if (rows.isNotEmpty()) item { Text("Orders by symbol", style = MaterialTheme.typography.titleMedium) }
                items(rows.groupingBy { it.symbol }.eachCount().toList().sortedByDescending { it.second }) {
                    Metric(it.first, it.second.toString())
                }
            } else {
                item { Text("${data.pagination.total} simulation orders") }
                if (rows.isEmpty()) item { Text("No matching orders.") }
                items(rows, key = { it.id }) { order ->
                    Card(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("${order.symbol}  ${order.side.uppercase()}  ·  ${order.status}", style = MaterialTheme.typography.titleMedium)
                            Text(order.masterOrderId)
                            Text("Quantity ${order.childQuantity}")
                            if (showPrices) Text("Price ${order.childPrice ?: order.masterPrice}")
                            Text(order.createdAt.replace('T', ' ').take(19), style = MaterialTheme.typography.bodySmall)
                            order.rejectedReason?.let { Text(it, color = MaterialTheme.colorScheme.error) }
                        }
                    }
                }
                if (data.pagination.totalPages > 1 || page > 1) item {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        TextButton({ page-- }, enabled = page > 1) { Text("Previous") }
                        TextButton({ page++ }, enabled = page < data.pagination.totalPages) { Text("Next") }
                    }
                }
            }
        }
    }
}

@Composable
fun RiskControls() {
    var status by remember { mutableStateOf<RiskStatus?>(null) }
    var busy by remember { mutableStateOf(false) }
    var confirm by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    fun load(change: Boolean = false) {
        if (busy) return
        val current = status
        busy = true
        error = false
        scope.launch {
            try {
                if (change && current != null) {
                    val result = if (current.active) ApiClient.api.reset("Android simulator")
                        else ApiClient.api.halt(HaltRequest())
                    check(result.success)
                }
                status = ApiClient.api.risk()
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                status = null
                error = true
            } finally {
                busy = false
            }
        }
    }
    LaunchedEffect(Unit) { load() }
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Heading("Risk & Kill Switch", busy) { load() }
        if (busy) LinearProgressIndicator(Modifier.fillMaxWidth())
        if (error) Text("Status unknown. Refresh before continuing.", color = MaterialTheme.colorScheme.error)
        status?.let { state ->
            Metric("Kill switch", if (state.active) "Active" else "Inactive")
            Metric("Total activations", state.totalActivations.toString())
            state.lastReason?.let { Metric("Last reason", it) }
            val action = if (state.active) "Reset kill switch" else "Activate kill switch"
            val effect = if (state.active) "Allow new mirrored orders again. Cancelled orders stay cancelled."
                else "Cancel pending orders and block new mirrored orders across all accounts on this server."
            Text(effect)
            Button(onClick = { confirm = true }, enabled = !busy) { Text(action) }
            if (confirm) AlertDialog(onDismissRequest = { confirm = false },
                title = { Text(action + "?") }, text = { Text(effect) },
                confirmButton = { TextButton({ confirm = false; load(true) }) { Text("Confirm") } },
                dismissButton = { TextButton({ confirm = false }) { Text("Cancel") } })
        }
    }
}

@Composable
fun DisplaySettings() {
    val prefs = LocalContext.current.getSharedPreferences("display", 0)
    var prices by remember { mutableStateOf(prefs.getBoolean("prices", true)) }
    var size by remember { mutableStateOf(prefs.getInt("pageSize", 20)) }
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Settings", style = MaterialTheme.typography.headlineSmall)
        Text("Order display", style = MaterialTheme.typography.titleMedium)
        FilterChip(selected = prices, onClick = {
            prices = !prices
            prefs.edit().putBoolean("prices", prices).apply()
        }, label = { Text(if (prices) "Hide prices" else "Show prices") })
        Text("Orders per page")
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            for (n in listOf(10, 20, 50)) FilterChip(selected = n == size, onClick = {
                size = n
                prefs.edit().putInt("pageSize", n).apply()
            }, label = { Text(n.toString()) })
        }
        Text("Changes are saved on this device.", style = MaterialTheme.typography.bodySmall)
        Metric("Trading mode", "Simulation")
    }
}
