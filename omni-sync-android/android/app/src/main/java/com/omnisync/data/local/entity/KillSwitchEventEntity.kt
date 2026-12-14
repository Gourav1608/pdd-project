package com.omnisync.data.local.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.PrimaryKey

@Entity(
    tableName = "kill_switch_events",
    foreignKeys = [
        ForeignKey(
            entity = AccountEntity::class,
            parentColumns = ["id"],
            childColumns = ["masterAccountId"],
            onDelete = ForeignKey.SET_NULL,
        ),
    ],
)
data class KillSwitchEventEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val triggeredAt: String,
    val triggeredBy: String,
    val reason: String, // MANUAL/SLIPPAGE_BREACH/MARGIN_BREACH/SYSTEM_ERROR/MAX_DRAWDOWN
    val description: String,
    val affectedAccounts: String, // JSON array
    val activeOrdersCancelled: Int = 0,
    val masterAccountId: Int? = null,
)