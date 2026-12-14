package com.omnisync.data.repository

import com.omnisync.data.api.Account
import com.omnisync.data.api.PaginatedAccountsResponse

interface AccountRepository {
    suspend fun getAccounts(
        page: Int = 1,
        limit: Int = 20,
        type: String? = null,
        status: String? = null,
        broker: String? = null,
        search: String? = null,
    ): Result<PaginatedAccountsResponse>

    suspend fun getAccount(accountId: String): Result<Account>

    suspend fun createAccount(data: Map<String, Any>): Result<Account>

    suspend fun updateAccount(accountId: String, data: Map<String, Any>): Result<Account>

    suspend fun deleteAccount(accountId: String): Result<Unit>

    suspend fun updateBalance(accountId: String, data: Map<String, Double>): Result<Account>

    // Local cache operations
    suspend fun cacheAccounts(accounts: List<com.omnisync.data.local.entity.AccountEntity>)
    suspend fun getCachedAccounts(): List<com.omnisync.data.local.entity.AccountEntity>
    suspend fun getCachedAccount(accountId: String): com.omnisync.data.local.entity.AccountEntity?
    suspend fun clearCache()