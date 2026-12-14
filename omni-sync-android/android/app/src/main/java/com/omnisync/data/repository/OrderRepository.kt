package com.omnisync.data.repository

import com.omnisync.data.api.MasterOrderInput
import com.omnisync.data.api.Order
import com.omnisync.data.api.PaginatedOrdersResponse
import com.omnisync.data.api.SimulationResult

interface OrderRepository {
    suspend fun simulateOrder(data: MasterOrderInput): Result<com.omnisync.data.api.SimulationResult>

    suspend fun processMasterOrder(data: MasterOrderInput): Result<com.omnisync.data.api.MirrorResponse>

    suspend fun getOrders(
        page: Int = 1,
        limit: Int = 20,
        masterAccountId: String? = null,
        childAccountId: String? = null,
        status: String? = null,
        mirrorMode: String? = null,
    ): Result<PaginatedOrdersResponse>

    suspend fun getOrder(orderId: Int): Result<Order>

    // Local cache operations
    suspend fun cacheOrders(orders: List<com.omnisync.data.local.entity.OrderEntity>)
    suspend fun getCachedOrders(
        masterAccountId: Int? = null,
        childAccountId: Int? = null,
        status: String? = null,
    ): List<com.omnisync.data.local.entity.OrderEntity>