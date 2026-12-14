package com.omnisync.data.local.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "orders",
    foreignKeys = [
        ForeignKey(
            entity = AccountEntity::class,
            parentColumns = ["id"],
            childColumns = ["masterAccountId"],
            onDelete = ForeignKey.CASCADE,
        ),
        ForeignKey(
            entity = AccountEntity::class,
            parentColumns = ["id"],
            childColumns = ["childAccountId"],
            onDelete = ForeignKey.SET_NULL,
        ),
    ],
    indices = [
        Index("masterAccountId", "status"),
        Index("childAccountId", "status"),
        Index("symbol", "status"),
    ],
)
data class OrderEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val masterOrderId: String,
    val childOrderId: String? = null,
    val masterAccountId: Int,
    val childAccountId: Int? = null,
    val symbol: String,
    val side: String, // BUY/SELL
    val type: String, // MARKET/LIMIT/STOP
    val masterQuantity: Double,
    val childQuantity: Double,
    val masterPrice: Double,
    val childPrice: Double? = null,
    val slippagePips: Double? = null,
    val status: String, // PENDING/FILLED/REJECTED/CANCELLED/SKIPPED_MARGIN/SKIPPED_SLIPPAGE
    val mirrorMode: String, // LIVE/SIMULATION
    val executedAt: String? = null,
    val filledAt: String? = null,
    val rejectedReason: String? = null,
    val createdAt: String = "",
    val updatedAt: String = "",
    val capitalRatioUsed: Double = 0.0,
    val marginBefore: Double? = null,
    val marginAfter: Double? = null,
    val brokerResponse: String? = null,
    val capitalRatioUsed: Double = 0.0,
)