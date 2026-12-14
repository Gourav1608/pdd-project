package com.omnisync.data.api

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

interface OmniSyncApi {

    // Health
    @GET("health")
    suspend fun healthCheck(): Response<Any>

    @GET("health/db")
    suspend fun dbHealthCheck(): Response<Any>

    // Accounts
    @GET("api/v1/accounts")
    suspend fun getAccounts(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20,
        @Query("type") type: String? = null,
        @Query("status") status: String? = null,
        @Query("broker") broker: String? = null,
        @Query("search") search: String? = null,
        @Query("sort_by") sortBy: String = "created_at",
        @Query("sort_order") sortOrder: String = "desc",
    ): Response<PaginatedAccountsResponse>

    @POST("api/v1/accounts")
    suspend fun createAccount(
        @Body data: CreateAccountRequest
    ): Response<AccountCreateResponse>

    @GET("api/v1/accounts/{accountId}")
    suspend fun getAccount(@Path("accountId") accountId: String): Response<AccountResponse>

    @PATCH("api/v1/accounts/{accountId}")
    suspend fun updateAccount(
        @Path("accountId") accountId: String,
        @Body data: UpdateAccountRequest
    ): Response<Any>

    @DELETE("api/v1/accounts/{accountId}")
    suspend fun deleteAccount(@Path("accountId") accountId: String): Response<Any>

    @POST("api/v1/accounts/{accountId}/balance")
    suspend fun updateBalance(
        @Path("accountId") accountId: String,
        @Body data: Map<String, Double>
    ): Response<Any>

    // Orders
    @POST("api/v1/orders/simulate")
    suspend fun simulateOrder(@Body data: MasterOrderInput): Response<SimulationResult>

    @POST("api/v1/orders/mirror")
    suspend fun processMasterOrder(@Body data: MasterOrderInput): Response<MirrorResponse>

    @GET("api/v1/orders")
    suspend fun getOrders(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20,
        @Query("master_account_id") masterAccountId: String? = null,
        @Query("child_account_id") childAccountId: String? = null,
        @Query("status") status: String? = null,
        @Query("mirror_mode") mirrorMode: String? = null,
    ): Response<PaginatedOrdersResponse>

    @GET("api/v1/orders/{orderId}")
    suspend fun getOrder(@Path("orderId") orderId: Int): Response<OrderResponse>

    // Kill Switch
    @GET("api/v1/kill-switch/status")
    suspend fun getKillSwitchStatus(): Response<KillSwitchStatus>

    @POST("api/v1/kill-switch/trigger")
    suspend fun triggerKillSwitch(@Body data: KillSwitchTriggerRequest): Response<KillSwitchTriggerResponse>

    @POST("api/v1/kill-switch/reset")
    suspend fun resetKillSwitch(@Query("reset_by") resetBy: String): Response<KillSwitchTriggerResponse>

    @GET("api/v1/kill-switch/history")
    suspend fun getKillSwitchHistory(@Query("limit") limit: Int = 50): Response<KillSwitchHistoryResponse>

    @GET("api/v1/kill-switch/stats")
    suspend fun getKillSwitchStats(): Response<KillSwitchStatsResponse>

    // Response wrapper classes
    class AccountResponse(val success: Boolean, val data: Account, val error: String? = null)
    class AccountCreateResponse(val success: Boolean, val data: AccountSummary, val error: String? = null)
    class PaginatedAccountsResponse(val success: Boolean, val data: List<Account>, val error: String?, val pagination: Pagination)
    class PaginatedOrdersResponse(val success: Boolean, val data: List<Order>, val error: String?, val pagination: Pagination)
    class AccountSummary(val id: Int, val accountId: String, val name: String, val type: AccountType, val status: AccountStatus)
    class MirrorResponse(val success: Boolean, val data: MirrorData, val error: String? = null)
    class MirrorData(val masterOrder: MasterOrderSummary, val childResults: List<ChildOrderResult>)
    class MasterOrderSummary(val masterOrderId: String, val status: String)
    class ChildOrderResult(
        val childAccountId: String,
        val success: Boolean,
        val orderId: String?,
        val childOrderId: String?,
        val quantity: Double,
        val price: Double?,
        val status: String,
        val error: String?,
        val slippagePips: Double?,
    )
    class OrderResponse(val success: Boolean, val data: Order, val error: String? = null)
    class SimulationResult(
        val masterOrder: MasterOrderSummary,
        val childAccounts: List<ChildAccountSimulation>,
        val summary: SimulationSummary,
    )
    class MasterOrderSummary(
        val symbol: String,
        val side: OrderSide,
        val quantity: Double,
        val price: Double,
    )
    class ChildAccountSimulation(
        val accountId: String,
        val accountName: String,
        val capitalRatio: Double,
        val calculatedQuantity: Double,
        val marginRequired: Double,
        val availableMargin: Double,
        val wouldExecute: Boolean,
        val rejectionReason: String? = null,
        val estimatedSlippagePips: Double,
    )
    class SimulationSummary(
        val totalChildren: Int,
        val wouldExecute: Int,
        val wouldReject: Int,
        val totalVolume: Double,
        val totalMarginRequired: Double,
    )
    class KillSwitchStatus(
        val active: Boolean,
        val lastTriggeredAt: String?,
        val lastReason: String?,
        val lastTriggeredBy: String?,
        val totalActivations: Int,
    )
    class KillSwitchTriggerRequest(
        val triggeredBy: String,
        val reason: String,
        val description: String,
        val masterAccountId: String,
    )
    class KillSwitchTriggerResponse(
        val success: Boolean,
        val data: KillSwitchStatus?,
        val error: String?,
    )
    class KillSwitchHistoryEvent(
        val id: Int,
        val triggeredAt: String,
        val triggeredBy: String,
        val reason: String,
        val description: String,
        val affectedAccounts: String,
        val activeOrdersCancelled: Int,
    )
    class KillSwitchHistoryResponse(
        val success: Boolean,
        val data: List<KillSwitchHistoryEvent>,
        val error: String? = null,
    )
    class KillSwitchStats(
        val totalActivations: Int,
        val currentlyActive: Boolean,
        val lastTriggeredAt: String?,
        val lastReason: String?,
    )
    class KillSwitchStatsResponse(
        val success: Boolean,
        val data: KillSwitchStats,
        val error: String? = null,
    )
    class Pagination(
        val page: Int,
        val limit: Int,
        val total: Int,
        val totalPages: Int,
    )
    class PaginationResponse(
        val page: Int,
        val limit: Int,
        val total: Int,
        val totalPages: Int,
    )
    class PaginatedOrdersResponse(
        val success: Boolean,
        val data: List<Order>,
        val error: String?,
        val pagination: Pagination,
    )