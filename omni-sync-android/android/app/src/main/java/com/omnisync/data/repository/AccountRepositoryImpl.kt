package com.omnisync.data.repository

import com.omnisync.data.api.Account
import com.omnisync.data.api.PaginatedAccountsResponse
import com.omnisync.data.api.OmniSyncApi
import com.omnisync.data.local.AppDatabase
import com.omnisync.data.local.entity.AccountEntity
import com.omnisync.data.local.converter.Converters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.tasks.await

@Singleton
class AccountRepositoryImpl @Inject constructor(
    private val api: OmniSyncApi,
    private val db: AppDatabase,
) : AccountRepository {

    override suspend fun getAccounts(
        page: Int = 1,
        limit: Int = 20,
        type: String? = null,
        status: String? = null,
        broker: String? = null,
        search: String? = null,
    ): Result<PaginatedAccountsResponse> = withContext(Dispatchers.IO) {
        try {
            val response = api.getAccounts(
                page = page,
                limit = limit,
                type = type,
                status = status,
                broker = broker,
                search = search,
            ).await()

            if (response.isSuccessful) {
                response.body()?.let { body ->
                    if (body.success) {
                        // Cache accounts locally
                        val entities = body.data.map { toEntity(it) }
                        db.accountDao().insertAll(entities)
                        return Result.success(body)
                    } else {
                        return Result.failure(Exception(body.error ?: "Unknown error"))
                    }
                }
                return Result.failure(Exception("Empty response"))
            } else {
                // Fallback to cache
                val cached = db.accountDao().getAllPaged(limit, (page - 1) * limit)
                return Result.success(PaginatedAccountsResponse(
                    success = true,
                    data = cached.map { toDomain(it) },
                    error = "Using cached data",
                    pagination = com.omnisync.data.api.Pagination(
                        page = page,
                        limit = limit,
                        total = cached.size,
                        totalPages = 1,
                    ),
                ))
            }
        } catch (e: Exception) {
            return Result.failure(e)
        }
    }

    override suspend fun getAccount(accountId: String): Result<Account> = withContext(Dispatchers.IO) {
        try {
            val response = api.getAccount(accountId).await()
            if (response.isSuccessful && response.body()?.success == true) {
                return Result.success(response.body()!.data)
            } else {
                // Fallback to cache
                val cached = db.accountDao().getByAccountId(accountId)
                cached?.let { return Result.success(toDomain(it)) }
                return Result.failure(Exception("Account not found"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun createAccount(data: Map<String, Any>): Result<Account> = withContext(Dispatchers.IO) {
        try {
            // This would need proper JSON serialization
            // For now, return a placeholder
            return Result.failure(Exception("Not implemented"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun updateAccount(accountId: String, data: Map<String, Any>): Result<Account> = withContext(Dispatchers.IO) {
        try {
            val response = api.updateAccount(accountId, data).await()
            if (response.isSuccessful) {
                return Result.success(Account(
                    id = 0,
                    accountId = accountId,
                    name = data["name"] as? String ?: "",
                    type = com.omnisync.data.api.AccountType.valueOf((data["type"] as? String)?.uppercase() ?: "CHILD"),
                    status = com.omnisync.data.api.AccountStatus.valueOf((data["status"] as? String)?.uppercase() ?: "ACTIVE"),
                    broker = "",
                    brokerAccountId = "",
                    capital = 0.0,
                    leverage = 100,
                    currency = "USD",
                    riskSettings = com.omnisync.data.api.RiskSettings(),
                    mirrorConfig = com.omnisync.data.api.MirrorConfig(),
                    createdAt = kotlinx.datetime.LocalDateTime.now(),
                    updatedAt = kotlinx.datetime.LocalDateTime.now(),
                ))
            }
            return Result.failure(Exception("Failed to update"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun deleteAccount(accountId: String): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val response = api.deleteAccount(accountId).await()
            if (response.isSuccessful) {
                db.accountDao().deleteByAccountId(accountId)
                return Result.success(Unit)
            }
            return Result.failure(Exception("Failed to delete"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun updateBalance(accountId: String, data: Map<String, Double>): Result<Account> = withContext(Dispatchers.IO) {
        try {
            val response = api.updateBalance(accountId, data).await()
            if (response.isSuccessful) {
                // Update local cache
                val entity = db.accountDao().getByAccountId(accountId)
                entity?.let {
                    it.balance = data["balance"]?.toBigDecimal() ?: it.balance
                    it.equity = data["equity"]?.toBigDecimal() ?: it.equity
                    it.availableMargin = data["availableMargin"]?.toBigDecimal() ?: it.availableMargin
                    it.usedMargin = data["usedMargin"]?.toBigDecimal() ?: it.usedMargin
                    db.accountDao().update(it)
                }
                return Result.success(Account(
                    id = 0,
                    accountId = accountId,
                    name = "",
                    type = com.omnisync.data.api.AccountType.CHILD,
                    status = com.omnisync.data.api.AccountStatus.ACTIVE,
                    broker = "",
                    brokerAccountId = "",
                    capital = 0.0,
                    leverage = 100,
                    currency = "USD",
                    riskSettings = com.omnisync.data.api.RiskSettings(),
                    mirrorConfig = com.omnisync.data.api.MirrorConfig(),
                    createdAt = kotlinx.datetime.LocalDateTime.now(),
                    updatedAt = kotlinx.datetime.LocalDateTime.now(),
                ))
            }
            return Result.failure(Exception("Failed to update balance"))
        } catch (e: Exception) {
            Result.failure(e)
        }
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

    private fun toEntity(account: Account): AccountEntity {
        val converter = Converters()
        return AccountEntity(
            id = account.id,
            accountId = account.accountId,
            name = account.name,
            type = account.type,
            status = account.status,
            broker = account.broker,
            brokerAccountId = account.brokerAccountId,
            apiKey = "", // Don't store credentials locally
            apiSecret = "",
            server = account.mirrorConfig.allowedSymbols?.joinToString(","),
            capital = account.capital,
            availableMargin = account.availableMargin,
            usedMargin = account.usedMargin,
            equity = account.equity,
            balance = account.balance,
            leverage = account.leverage,
            currency = account.currency,
            maxSlippagePips = account.riskSettings.maxSlippagePips,
            minLotSize = account.riskSettings.minLotSize.toDouble(),
            lotStep = account.riskSettings.lotStep.toDouble(),
            marginBufferPercent = account.riskSettings.marginBufferPercent,
            maxDrawdownPercent = account.riskSettings.maxDrawdownPercent?.toDouble(),
            dailyLossLimit = account.riskSettings.dailyLossLimit?.toDouble(),
            mirrorEnabled = account.mirrorConfig.isEnabled,
            capitalRatio = account.mirrorConfig.capitalRatio.toDouble(),
            fixedLotSize = account.mirrorConfig.fixedLotSize?.toDouble(),
            useFixedLot = account.mirrorConfig.useFixedLot,
            maxPositions = account.mirrorConfig.maxPositions,
            allowedSymbols = account.mirrorConfig.allowedSymbols?.joinToString(","),
            blockedSymbols = account.mirrorConfig.blockedSymbols?.joinToString(","),
            createdAt = account.createdAt.toString(),
            updatedAt = account.updatedAt.toString(),
            lastSyncAt = kotlinx.datetime.LocalDateTime.now().toString(),
            lastError = null,
            totalTrades = 0,
            totalVolume = 0.0,
            totalPnl = 0.0,
        )
    }

    private fun toDomain(entity: AccountEntity): Account {
        return Account(
            id = entity.id,
            accountId = entity.accountId,
            name = entity.name,
            type = entity.type,
            status = entity.status,
            broker = entity.broker,
            brokerAccountId = entity.brokerAccountId,
            capital = entity.capital.toDouble(),
            availableMargin = entity.availableMargin.toDouble(),
            usedMargin = entity.usedMargin.toDouble(),
            equity = entity.equity.toDouble(),
            balance = entity.balance.toDouble(),
            leverage = entity.leverage,
            currency = entity.currency,
            riskSettings = com.omnisync.data.api.RiskSettings(
                maxSlippagePips = entity.maxSlippagePips,
                minLotSize = entity.minLotSize.toBigDecimal(),
                lotStep = entity.lotStep.toBigDecimal(),
                marginBufferPercent = entity.marginBufferPercent,
                maxDrawdownPercent = entity.maxDrawdownPercent?.toBigDecimal(),
                dailyLossLimit = entity.dailyLossLimit?.toBigDecimal(),
            ),
            mirrorConfig = com.omnisync.data.api.MirrorConfig(
                isEnabled = entity.mirrorEnabled,
                capitalRatio = entity.capitalRatio.toBigDecimal(),
                fixedLotSize = entity.fixedLotSize?.toBigDecimal(),
                useFixedLot = entity.useFixedLot,
                maxPositions = entity.maxPositions,
                allowedSymbols = entity.allowedSymbols?.split(","),
                blockedSymbols = entity.blockedSymbols?.split(","),
            ),
            createdAt = kotlinx.datetime.LocalDateTime.parse(entity.createdAt),
            updatedAt = kotlinx.datetime.LocalDateTime.parse(entity.updatedAt),
            lastSyncAt = entity.lastSyncAt?.let { kotlinx.datetime.LocalDateTime.parse(it) },
            lastError = entity.lastError,
            totalTrades = entity.totalTrades,
            totalVolume = entity.totalVolume.toDouble(),
            totalPnl = entity.totalPnl.toDouble(),
        )
    }
}