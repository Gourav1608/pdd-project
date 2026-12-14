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

@Singleton
class OrderRepositoryImpl @Inject constructor(
    private val api: OmniSyncApi,
    private val db: AppDatabase,
) : OrderRepository {

    override suspend fun simulateOrder(data: MasterOrderInput): Result<SimulationResult> = withContext(Dispatchers.IO) {
        try {
            val response = api.simulateOrder(data).await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception("Simulation failed"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun processMasterOrder(data: MasterOrderInput): Result<com.omnisync.data.api.MirrorResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.processMasterOrder(data).await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception("Order processing failed"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getOrders(
        page: Int = 1,
        limit: Int = 20,
        masterAccountId: String? = null,
        childAccountId: String? = null,
        status: String? = null,
        mirrorMode: String? = null,
    ): Result<PaginatedOrdersResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getOrders(
                page = page,
                limit = limit,
                masterAccountId = masterAccountId,
                childAccountId = childAccountId,
                status = status,
                mirrorMode = mirrorMode,
            ).await()

            if (response.isSuccessful) {
                return Result.success(response.body()!!)
            }
            return Result.failure(Exception("Failed to fetch orders"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getOrder(orderId: Int): Result<Order> = withContext(Dispatchers.IO) {
        try {
            val response = api.getOrder(orderId).await()
            if (response.isSuccessful) {
                return Result.success(response.body()!!.data)
            }
            return Result.failure(Exception("Order not found"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Local cache operations
    override suspend fun cacheOrders(orders: List<com.omnisync.data.local.entity.OrderEntity>) {
        db.orderDao().insertAll(orders)
    }

    override suspend fun getCachedOrders(
        masterAccountId: Int? = null,
        childAccountId: Int? = null,
        status: String? = null,
    ): List<com.omnisync.data.local.entity.OrderEntity> = withContext(Dispatchers.IO) {
        if (masterAccountId != null) {
            return db.orderDao().getByMasterAccount(masterAccountId)
        } else if (childAccountId != null) {
            return db.orderDao().getByChildAccount(childAccountId)
        } else if (status != null) {
            return db.orderDao().getByStatus(status)
        }
        return db.orderDao().getAllPaged(100, 0)
    }
}