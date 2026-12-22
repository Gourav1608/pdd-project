package com.omnisync.data.api

import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Body
import retrofit2.http.Query

interface OmniSyncApi {
    @GET("api/v1/orders")
    suspend fun orders(
        @Query("page") page: Int,
        @Query("limit") limit: Int,
        @Query("status") status: String? = null,
        @Query("mirror_mode") mode: String = "simulation"
    ): OrderPage

    @GET("api/v1/kill-switch/status")
    suspend fun risk(): RiskStatus

    @POST("api/v1/kill-switch/trigger")
    suspend fun halt(@Body request: HaltRequest): RiskResult

    @POST("api/v1/kill-switch/reset")
    suspend fun reset(@Query("reset_by") actor: String): RiskResult

    @GET("health")
    suspend fun health(): Response<HealthResponse>

    @GET("api/v1/accounts")
    suspend fun getAccounts(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20,
        @Query("type") type: String? = null,
        @Query("status") status: String? = null,
        @Query("search") search: String? = null,
    ): Response<AccountListResponse>
}
