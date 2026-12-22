package com.omnisync.ui.risk

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.omnisync.data.repository.KillSwitchRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.mutableStateOf

@HiltViewModel
class RiskViewModel @Inject constructor(
    private val killSwitchRepository: KillSwitchRepository
) : ViewModel() {

    val killSwitchStatus = MutableStateFlow(com.omnisync.data.api.KillSwitchStatus(active = false))
    val isLoading = mutableStateOf(true)

    init {
        loadStatus()
    }

    fun loadStatus() {
        viewModelScope.launch {
            isLoading.value = true
            val result = killSwitchRepository.getStatus()
            result.onSuccess { killSwitchStatus.value = it }
            isLoading.value = false
        }
    }

    fun resetKillSwitch() {
        viewModelScope.launch {
            // Implement reset
        }
    }
}