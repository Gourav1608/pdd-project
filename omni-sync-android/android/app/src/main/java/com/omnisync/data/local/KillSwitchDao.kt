package com.omnisync.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.omnisync.data.local.entity.KillSwitchEventEntity

@Dao
interface KillSwitchDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(event: KillSwitchEventEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(events: List<KillSwitchEventEntity>)

    @Query("SELECT * FROM kill_switch_events ORDER BY triggeredAt DESC LIMIT :limit")
    suspend fun getHistory(limit: Int = 50): List<KillSwitchEventEntity>

    @Query("SELECT * FROM kill_switch_events ORDER BY triggeredAt DESC")
    suspend fun getAllHistory(): List<KillSwitchEventEntity>

    @Query("SELECT COUNT(*) FROM kill_switch_events")
    suspend fun countTotal(): Int

    @Query("SELECT * FROM kill_switch_events WHERE triggeredBy = :triggeredBy ORDER BY triggeredAt DESC")
    suspend fun getByTriggeredBy(triggeredBy: String): List<KillSwitchEventEntity>
}