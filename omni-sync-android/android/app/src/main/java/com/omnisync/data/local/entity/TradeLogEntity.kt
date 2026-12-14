package com.omnisync.data.local.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "trade_logs",
    foreignKeys = [
        ForeignKey(
            entity = OrderEntity::class,
            parentColumns = ["id"],
            childColumns = ["orderId"],
            onDelete = ForeignKey.CASCADE,
        ),
        ForeignKey(
            entity = AccountEntity::class,
            parentColumns = ["id"],
            childColumns = ["accountId"],
            onDelete = ForeignKey.CASCADE,
        ),
    ],
    indices = [
        Index("accountId", "executedAt"),
        Index("symbol", "executedAt"),
    ],
)
data class TradeLogEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val orderId: Int,
    val accountId: Int,
    val accountType: String, // MASTER/CHILD
    val symbol: String,
    val side: String, // BUY/SELL
    val quantity: Double,
    val price: Double,
    val commission: Double = 0.0,
    val swap: Double = 0.0,
    val pnl: Double = 0.0,
    val executedAt: String,
)