package com.omnisync.data.repository

import com.omnisync.data.api.Account
import com.omnisync.data.api.PaginatedAccountsResponse
import com.omnisync.data.api.OmniSyncApi
import com.omnisync.data.local.AppDatabase
import com.omnisync.data.local.entity.AccountEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.tasks.await
import kotlin.Result

@Singleton
class AccountRepositoryImpl @Inject constructor(
    private val api: OmniSyncApi,
    private val db: AppDatabase,
) : AccountRepository {

    override suspend fun getAccounts(
        page: Int,
        limit: Int,
        type: String?,
        status: String?,
        broker: String?,
        search: String?
    ): Result<PaginatedAccountsResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getAccounts(page, limit, type, status, broker, search, "created_at", "desc").await()
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getAccount(accountId: String): Result<Account> = withContext(Dispatchers.IO) {
        try {
            val response = api.getAccount(accountId).await()
            if (response.isSuccessful && response.body()?.success == true) {
                Result.success(response.body()!!.data)
            } else {
                Result.failure(Exception("Account not found"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun createAccount(data: Map<String, Any>): Result<Account> = withContext(Dispatchers.IO) {
        Result.failure(Exception("Not implemented"))
    }

    override suspend fun updateAccount(accountId: String, data: Map<String, Any>): Result<Account> = withContext(Dispatchers.IO) {
        Result.failure(Exception("Not implemented"))
    }

    override suspend fun deleteAccount(accountId: String): Result<Unit> = withContext(Dispatchers.IO) {
        Result.failure(Exception("Not implemented"))
    }

    override suspend fun updateBalance(accountId: String, data: Map<String, Double>): Result<Account> = withContext(Dispatchers.IO) {
        Result.failure(Exception("Not implemented"))
    }

    // Local cache operations
    override suspend fun cacheAccounts(accounts: List<AccountEntity>) = withContext(Dispatchers.IO) {
        db.accountDao().insertAll(accounts)
    }

    override suspend fun getCachedAccounts(): List<AccountEntity> = withContext(Dispatchers.IO) {
        db.accountDao().getAllPaged(100, 0)
    }

    override suspend fun getCachedAccount(accountId: String): AccountEntity? = withContext(Dispatchers.IO) {
        db.accountDao().getByAccountId(accountId)
    }

    override suspend fun clearCache() = withContext(Dispatchers.IO) {
        db.accountDao().deleteAll()
    }
}