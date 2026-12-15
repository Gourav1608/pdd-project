package com.omnisync.data.api

import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.Query

interface OmniSyncApi {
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
