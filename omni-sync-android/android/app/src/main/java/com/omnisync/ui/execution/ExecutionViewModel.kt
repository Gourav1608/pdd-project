package com.omnisync.ui.execution

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.omnisync.data.repository.OrderRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.mutableStateOf

@HiltViewModel
class ExecutionViewModel @Inject constructor(
    private val orderRepository: OrderRepository
) : ViewModel() {

    val executions = MutableStateFlow(emptyList<com.omnisync.data.local.entity.OrderEntity>())
    val isLoading = mutableStateOf(true)

    init {
        loadExecutions()
    }

    fun loadExecutions() {
        viewModelScope.launch {
            isLoading.value = true
            executions.value = orderRepository.getCachedOrders()
            isLoading.value = false
        }
    }
}