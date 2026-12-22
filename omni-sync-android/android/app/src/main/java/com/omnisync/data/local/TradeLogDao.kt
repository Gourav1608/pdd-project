package com.omnisync.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.omnisync.data.local.entity.TradeLogEntity

@Dao
interface TradeLogDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(log: TradeLogEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(logs: List<TradeLogEntity>)

    @Query("SELECT * FROM trade_logs WHERE accountId = :accountId ORDER BY executedAt DESC LIMIT :limit")
    suspend fun getByAccount(accountId: Int, limit: Int = 100): List<TradeLogEntity>

    @Query("SELECT * FROM trade_logs WHERE orderId = :orderId")
    suspend fun getByOrderId(orderId: Int): TradeLogEntity?

    @Query("SELECT * FROM trade_logs WHERE symbol = :symbol ORDER BY executedAt DESC LIMIT :limit")
    suspend fun getBySymbol(symbol: String, limit: Int = 50): List<TradeLogEntity>

    @Query("SELECT SUM(pnl) FROM trade_logs WHERE accountId = :accountId")
    suspend fun getTotalPnl(accountId: Int): Double?

    @Query("SELECT COUNT(*) FROM trade_logs WHERE accountId = :accountId")
    suspend fun countByAccount(accountId: Int): Int
}