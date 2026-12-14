package com.omnisync.data.repository

import com.omnisync.data.api.KillSwitchHistoryEvent
import com.omnisync.data.api.KillSwitchHistoryResponse
import com.omnisync.data.api.KillSwitchStats
import com.omnisync.data.api.KillSwitchStatsResponse
import com.omnisync.data.api.KillSwitchStatus
import com.omnisync.data.api.KillSwitchTriggerRequest
import com.omnisync.data.api.KillSwitchTriggerResponse

interface KillSwitchRepository {
    suspend fun getStatus(): Result<KillSwitchStatus>

    suspend fun trigger(data: com.omnisync.data.api.KillSwitchTriggerRequest): Result<KillSwitchTriggerResponse>

    suspend fun reset(resetBy: String): Result<KillSwitchTriggerResponse>

    suspend fun getHistory(limit: Int = 50): Result<KillSwitchHistoryResponse>

    suspend fun getStats(): Result<com.omnisync.data.api.KillSwitchStatsResponse>

    // Local cache operations
    suspend fun cacheEvents(events: List<com.omnisync.data.local.entity.KillSwitchEventEntity>)
    suspend fun getCachedHistory(limit: Int = 50): List<com.omnisync.data.local.entity.KillSwitchEventEntity>