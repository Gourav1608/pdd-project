package com.omnisync.ui.orders

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.omnisync.data.repository.OrderRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.mutableStateOf

@HiltViewModel
class OrdersViewModel @Inject constructor(
    private val orderRepository: OrderRepository
) : ViewModel() {

    val orders = MutableStateFlow(emptyList<com.omnisync.data.local.entity.OrderEntity>())
    val isLoading = mutableStateOf(true)

    init {
        loadOrders()
    }

    fun loadOrders() {
        viewModelScope.launch {
            isLoading.value = true
            orders.value = orderRepository.getCachedOrders()
            isLoading.value = false
        }
    }
}