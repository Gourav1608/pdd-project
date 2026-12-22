package com.omnisync.ui.analytics

import androidx.lifecycle.ViewModel
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.mutableStateOf

@HiltViewModel
class AnalyticsViewModel @Inject constructor() : ViewModel() {

    data class AnalyticsMetrics(
        val totalEquity: Double = 0.0,
        val totalPnl: Double = 0.0,
        val winRate: Double = 0.0,
        val sharpeRatio: Double = 0.0,
        val maxDrawdown: Double = 0.0,
        val profitFactor: Double = 0.0,
    )

    val metrics = MutableStateFlow(AnalyticsMetrics())
    val isLoading = mutableStateOf(false)
}