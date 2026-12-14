package com.omnisync.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.omnisync.data.api.AccountType
import com.omnisync.data.api.AccountStatus
import kotlinx.datetime.LocalDateTime

@Entity(tableName = "accounts")
data class AccountEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val accountId: String,
    val name: String,
    val type: AccountType,
    val status: AccountStatus,
    val broker: String,
    val brokerAccountId: String,
    val apiKey: String,
    val apiSecret: String,
    val server: String? = null,
    val capital: Double,
    val availableMargin: Double = 0.0,
    val usedMargin: Double = 0.0,
    val equity: Double = 0.0,
    val balance: Double = 0.0,
    val leverage: Int = 100,
    val currency: String = "USD",
    val maxSlippagePips: Int = 3,
    val minLotSize: Double = 0.01,
    val lotStep: Double = 0.01,
    val marginBufferPercent: Int = 10,
    val maxDrawdownPercent: Double? = null,
    val dailyLossLimit: Double? = null,
    val mirrorEnabled: Boolean = false,
    val capitalRatio: Double = 100.0,
    val fixedLotSize: Double? = null,
    val useFixedLot: Boolean = false,
    val maxPositions: Int = 100,
    val allowedSymbols: String? = null, // JSON
    val blockedSymbols: String? = null, // JSON
    val createdAt: String = "",
    val updatedAt: String = "",
    val lastSyncAt: String? = null,
    val lastError: String? = null,
    val totalTrades: Int = 0,
    val totalVolume: Double = 0.0,
    val totalPnl: Double = 0.0,
)