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
import kotlinx.coroutines.tasks.await
import kotlin.Result

@Singleton
class KillSwitchRepositoryImpl @Inject constructor(
    private val api: OmniSyncApi,
    private val db: AppDatabase,
) : KillSwitchRepository {

    override suspend fun getStatus(): Result<KillSwitchStatus> = withContext(Dispatchers.IO) {
        try {
            val response = api.getKillSwitchStatus().await()
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun trigger(data: KillSwitchTriggerRequest): Result<KillSwitchTriggerResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.triggerKillSwitch(data).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun reset(resetBy: String): Result<KillSwitchTriggerResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.resetKillSwitch(resetBy).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getHistory(limit: Int): Result<KillSwitchHistoryResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getKillSwitchHistory(limit).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getStats(): Result<KillSwitchStatsResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getKillSwitchStats().await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Local cache operations
    override suspend fun cacheEvents(events: List<KillSwitchEventEntity>) = withContext(Dispatchers.IO) {
        db.killSwitchDao().insertAll(events)
    }

    override suspend fun getCachedHistory(limit: Int): List<KillSwitchEventEntity> = withContext(Dispatchers.IO) {
        db.killSwitchDao().getAllPaged(limit, 0)
    }
}