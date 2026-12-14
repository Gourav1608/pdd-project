package com.omnisync.data.repository

import com.omnisync.data.api.KillSwitchHistoryEvent
import com.omnisync.data.api.KillSwitchHistoryResponse
import com.omnisync.data.api.KillSwitchStatus
import com.omnisync.data.api.KillSwitchStats
import com.omnisync.data.api.KillSwitchStatsResponse
import com.omnisync.data.api.KillSwitchTriggerRequest
import com.omnisync.data.api.KillSwitchTriggerResponse
import com.omnisync.data.api.OmniSyncApi
import com.omnisync.data.local.AppDatabase
import com.omnisync.data.local.entity.KillSwitchEventEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class KillSwitchRepositoryImpl @Inject constructor(
    private val api: OmniSyncApi,
    private val db: AppDatabase,
) : KillSwitchRepository {

    override suspend fun getStatus(): Result<com.omnisync.data.api.KillSwitchStatus> = withContext(Dispatchers.IO) {
        try {
            val response = api.getKillSwitchStatus().await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception("Failed to fetch status"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun trigger(data: com.omnisync.data.api.KillSwitchTriggerRequest): Result<KillSwitchTriggerResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.triggerKillSwitch(data).await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception(response.body()?.error ?: "Failed to trigger"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun reset(resetBy: String): Result<KillSwitchTriggerResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.resetKillSwitch(resetBy).await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception("Failed to reset"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getHistory(limit: Int = 50): Result<KillSwitchHistoryResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getKillSwitchHistory(limit).await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            // Fallback to cache
            val cached = db.killSwitchDao().getHistory(limit)
            val events = cached.map { toDomain(it) }
            return Result.success(KillSwitchHistoryResponse(
                success = true,
                data = events,
                error = "Using cached data",
            ))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getStats(): Result<com.omnisync.data.api.KillSwitchStatsResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getKillSwitchStats().await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception("Failed to fetch stats"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Local cache operations
    override suspend fun cacheEvents(events: List<com.omnisync.data.local.entity.KillSwitchEventEntity>) = withContext(Dispatchers.IO) {
        db.killSwitchDao().insertAll(events)
    }

    override suspend fun getCachedHistory(limit: Int = 50): List<com.omnisync.data.local.entity.KillSwitchEventEntity> = withContext(Dispatchers.IO) {
        db.killSwitchDao().getHistory(limit)
    }

    private fun toDomain(entity: KillSwitchEventEntity): com.omnisync.data.api.KillSwitchHistoryEvent {
        return com.omnisync.data.api.KillSwitchHistoryEvent(
            id = entity.id,
            triggeredAt = kotlinx.datetime.LocalDateTime.parse(entity.triggeredAt),
            triggeredBy = entity.triggeredBy,
            reason = entity.reason,
            description = entity.description,
            affectedAccounts = entity.affectedAccounts,
            activeOrdersCancelled = entity.activeOrdersCancelled,
        )
    }
}