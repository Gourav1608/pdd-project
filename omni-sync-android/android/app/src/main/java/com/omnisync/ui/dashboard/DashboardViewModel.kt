package com.omnisync.ui.dashboard

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.omnisync.data.repository.AccountRepository
import com.omnisync.data.repository.KillSwitchRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val accountRepository: AccountRepository,
    private val killSwitchRepository: KillSwitchRepository
) : ViewModel() {

    val accountsUiState = MutableStateFlow(emptyList<com.omnisync.data.local.entity.AccountEntity>())
    val killSwitchStatus = MutableStateFlow(com.omnisync.data.api.KillSwitchStatus(active = false))

    init {
        loadData()
    }

    fun loadData() {
        viewModelScope.launch {
            accountsUiState.value = accountRepository.getCachedAccounts()
        }
        viewModelScope.launch {
            val result = killSwitchRepository.getStatus()
            result.onSuccess { killSwitchStatus.value = it }
        }
    }
}