package com.omnisync.data.repository

import com.omnisync.data.api.MasterOrderInput
import com.omnisync.data.api.MirrorResponse
import com.omnisync.data.api.Order
import com.omnisync.data.api.PaginatedOrdersResponse
import com.omnisync.data.api.SimulationResult
import com.omnisync.data.api.OmniSyncApi
import com.omnisync.data.local.AppDatabase
import com.omnisync.data.local.entity.OrderEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.tasks.await
import kotlin.Result

@Singleton
class OrderRepositoryImpl @Inject constructor(
    private val api: OmniSyncApi,
    private val db: AppDatabase,
) : OrderRepository {

    override suspend fun simulateOrder(data: MasterOrderInput): Result<SimulationResult> = withContext(Dispatchers.IO) {
        try {
            val response = api.simulateOrder(data).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun processMasterOrder(data: MasterOrderInput): Result<MirrorResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.processMasterOrder(data).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getOrders(
        page: Int,
        limit: Int,
        masterAccountId: String?,
        childAccountId: String?,
        status: String?,
        mirrorMode: String?
    ): Result<PaginatedOrdersResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getOrders(page, limit, masterAccountId, childAccountId, status, mirrorMode).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getOrder(orderId: Int): Result<Order> = withContext(Dispatchers.IO) {
        try {
            val response = api.getOrder(orderId).await()
            if (response.isSuccessful) {
                Result.success(response.body()!!.data)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Local cache operations
    override suspend fun cacheOrders(orders: List<OrderEntity>) = withContext(Dispatchers.IO) {
        db.orderDao().insertAll(orders)
    }

    override suspend fun getCachedOrders(
        masterAccountId: Int?,
        childAccountId: Int?,
        status: String?
    ): List<OrderEntity> = withContext(Dispatchers.IO) {
        db.orderDao().getAllPaged(100, 0)
    }
}