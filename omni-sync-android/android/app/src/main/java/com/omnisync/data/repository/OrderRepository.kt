package com.omnisync.data.repository

import com.omnisync.data.api.MasterOrderInput
import com.omnisync.data.api.Order
import com.omnisync.data.api.PaginatedOrdersResponse
import com.omnisync.data.api.SimulationResult
import com.omnisync.data.api.MirrorResponse

interface OrderRepository {
    suspend fun simulateOrder(data: MasterOrderInput): Result<SimulationResult>

    suspend fun processMasterOrder(data: MasterOrderInput): Result<MirrorResponse>

    suspend fun getOrders(
        page: Int,
        limit: Int,
        masterAccountId: String?,
        childAccountId: String?,
        status: String?,
        mirrorMode: String?
    ): Result<PaginatedOrdersResponse>

    suspend fun getOrder(orderId: Int): Result<Order>

    // Local cache operations
    suspend fun cacheOrders(orders: List<com.omnisync.data.local.entity.OrderEntity>)
    suspend fun getCachedOrders(
        masterAccountId: Int?,
        childAccountId: Int?,
        status: String?
    ): List<com.omnisync.data.local.entity.OrderEntity>
}