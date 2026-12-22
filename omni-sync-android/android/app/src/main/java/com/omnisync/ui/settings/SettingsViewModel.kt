package com.omnisync.ui.settings

import androidx.lifecycle.ViewModel
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow

@HiltViewModel
class SettingsViewModel @Inject constructor() : ViewModel() {

    val notificationsEnabled = MutableStateFlow(true)
    val darkModeEnabled = MutableStateFlow(false)

    fun setNotificationsEnabled(enabled: Boolean) {
        notificationsEnabled.value = enabled
    }

    fun setDarkModeEnabled(enabled: Boolean) {
        darkModeEnabled.value = enabled
    }
}