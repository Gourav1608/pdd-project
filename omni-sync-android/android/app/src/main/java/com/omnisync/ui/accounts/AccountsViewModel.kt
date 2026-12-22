package com.omnisync.ui.accounts

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.omnisync.data.repository.AccountRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.mutableStateOf

@HiltViewModel
class AccountsViewModel @Inject constructor(
    private val accountRepository: AccountRepository
) : ViewModel() {

    val accounts = MutableStateFlow(emptyList<com.omnisync.data.local.entity.AccountEntity>())
    val isLoading = mutableStateOf(true)

    init {
        loadAccounts()
    }

    fun loadAccounts() {
        viewModelScope.launch {
            isLoading.value = true
            val result = accountRepository.getCachedAccounts()
            accounts.value = result
            isLoading.value = false
        }
    }
}