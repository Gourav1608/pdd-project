package com.omnisync.ui.settings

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
import androidx.compose.material3.Switch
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
fun SettingsScreen(
    onNavigate: (String) -> Unit,
    viewModel: SettingsViewModel = viewModel(),
) {
    val notificationsEnabled by viewModel.notificationsEnabled.collectAsStateWithLifecycle(initialValue = true)
    val darkModeEnabled by viewModel.darkModeEnabled.collectAsStateWithLifecycle(initialValue = false)

    Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // Profile Card
        ProfileCard()

        // Notifications
        SettingsSection(title = "Notifications") {
            SwitchRow(
                title = "Enable Notifications",
                subtitle = "Receive push notifications for order updates",
                checked = notificationsEnabled,
                onCheckedChange = { viewModel.setNotificationsEnabled(it) },
            )
            SwitchRow(
                title = "Order Fills",
                subtitle = "Notify when orders are filled",
                checked = true,
                onCheckedChange = {},
            )
            SwitchRow(
                title = "Kill Switch Alerts",
                subtitle = "Immediate alerts when kill switch activates",
                checked = true,
                onCheckedChange = {},
            )
            SwitchRow(
                title = "Margin Warnings",
                subtitle = "Alert when margin usage exceeds threshold",
                checked = false,
                onCheckedChange = {},
            )
        }

        // Security
        SettingsSection(title = "Security") {
            SettingRow(
                title = "Change Password",
                subtitle = "Update your account password",
                icon = Icons.Default.Lock,
                onClick = { /* navigate to change password */ },
            )
            SettingRow(
                title = "Two-Factor Authentication",
                subtitle = "Add an extra layer of security",
                icon = Icons.Default.Security,
                onClick = { /* navigate to 2FA setup */ },
            )
            SettingRow(
                title = "Biometric Login",
                subtitle = "Use fingerprint or face ID",
                icon = Icons.Default.Fingerprint,
                onClick = { /* navigate to biometric setup */ },
            )
            SettingRow(
                title = "API Keys",
                subtitle = "Manage your API credentials",
                icon = Icons.Default.Key,
                onClick = { /* navigate to API keys */ },
            )
        }

        // Appearance
        SettingsSection(title = "Appearance") {
            SwitchRow(
                title = "Dark Mode",
                subtitle = "Use dark theme",
                checked = darkModeEnabled,
                onCheckedChange = { viewModel.setDarkModeEnabled(it) },
            )
            SettingRow(
                title = "Language",
                subtitle = "English (US)",
                icon = Icons.Default.Language,
                onClick = { /* navigate to language selection */ },
            )
        }

        // Data & Sync
        SettingsSection(title = "Data & Sync") {
            SwitchRow(
                title = "Auto Sync",
                subtitle = "Automatically sync data in background",
                checked = true,
                onCheckedChange = {},
            )
            SettingRow(
                title = "Sync Now",
                subtitle = "Manually trigger data synchronization",
                icon = Icons.Default.Sync,
                onClick = { /* trigger sync */ },
            )
            SettingRow(
                title = "Clear Cache",
                subtitle = "Remove locally cached data",
                icon = Icons.Default.Delete,
                onClick = { /* clear cache */ },
            )
        }

        // About
        SettingsSection(title = "About") {
            SettingRow(
                title = "Version",
                subtitle = "1.0.0",
                icon = Icons.Default.Info,
                onClick = {},
            )
            SettingRow(
                title = "Terms of Service",
                subtitle = "Read our terms and conditions",
                icon = Icons.Default.Description,
                onClick = { /* navigate to TOS */ },
            )
            SettingRow(
                title = "Privacy Policy",
                subtitle = "Read our privacy policy",
                icon = Icons.Default.PrivacyTip,
                onClick = { /* navigate to privacy policy */ },
            )
            SettingRow(
                title = "Open Source Licenses",
                subtitle = "View third-party licenses",
                icon = Icons.Default.LibraryBooks,
                onClick = { /* navigate to licenses */ },
            )
        }

        // Logout
        Card(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.errorContainer,
            ),
        ) {
            androidx.compose.material3.TextButton(
                onClick = { /* logout */ },
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                colors = androidx.compose.material3.ButtonDefaults.textButtonColors(
                    contentColor = MaterialTheme.colorScheme.error,
                ),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                ) {
                    Icon(imageVector = Icons.Default.Logout, contentDescription = null, tint = MaterialTheme.colorScheme.error)
                    androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(8.dp))
                    Text(text = "Sign Out", color = MaterialTheme.colorScheme.error, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
                }
            }
        }
    }
}

@Composable
fun ProfileCard() {
    Card(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        ),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            androidx.compose.material3.Icon(
                imageVector = Icons.Default.Person,
                contentDescription = null,
                modifier = Modifier.size(56.dp),
                tint = MaterialTheme.colorScheme.primary,
            )
            Column {
                Text(text = "John Trader", fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                Text(text = "john.trader@omni-sync.com", fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                Text(text = "Premium Plan", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
            }
        }
    }
}

@Composable
fun SettingsSection(
    title: String,
    content: @Composable () -> Unit,
) {
    Column(modifier = Modifier.fillMaxWidth().padding(16.dp)) {
        Text(text = title, fontSize = 14.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
        androidx.compose.foundation.layout.Spacer(modifier = androidx.compose.foundation.layout.PaddingValues(8.dp))
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
            ),
        ) {
            Column(modifier = Modifier.padding(8.dp)) {
                content()
            }
        }
    }
}

@Composable
fun SwitchRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column {
            Text(text = title, fontSize = 16.sp)
            Text(text = subtitle, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = androidx.compose.material3.SwitchDefaults.colors(
                checkedThumbColor = MaterialTheme.colorScheme.primary,
                checkedTrackColor = MaterialTheme.colorScheme.primaryContainer,
            ),
        )
    }
}

@Composable
fun SettingRow(
    title: String,
    subtitle: String,
    icon: androidx.compose.material.icons.Icons.Outlined,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .fillMaxWidth()
            .clickable { onClick() },
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(imageVector = icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(24.dp))
            Column {
                Text(text = title, fontSize = 16.sp)
                Text(text = subtitle, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
            }
        }
        Icon(imageVector = Icons.Default.ChevronRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
    }
}

@AndroidEntryPoint
class SettingsViewModel @Inject constructor(
) : ViewModel() {

    val notificationsEnabled = mutableStateOf(true)
    val darkModeEnabled = mutableStateOf(false)

    fun setNotificationsEnabled(enabled: Boolean) {
        notificationsEnabled.value = enabled
    }

    fun setDarkModeEnabled(enabled: Boolean) {
        darkModeEnabled.value = enabled
        // Apply theme change
    }
}