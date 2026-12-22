package com.omnisync.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import androidx.room.Delete
import com.omnisync.data.local.entity.AccountEntity

@Dao
interface AccountDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(account: AccountEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(accounts: List<AccountEntity>)

    @Update
    suspend fun update(account: AccountEntity): Int

    @Delete
    suspend fun delete(account: AccountEntity)

    @Query("SELECT * FROM accounts WHERE accountId = :accountId")
    suspend fun getByAccountId(accountId: String): AccountEntity?

    @Query("SELECT * FROM accounts WHERE id = :id")
    suspend fun getById(id: Int): AccountEntity?

    @Query("SELECT * FROM accounts WHERE type = :type AND status = :status")
    suspend fun getByTypeAndStatus(type: String, status: String): List<AccountEntity>

    @Query("SELECT * FROM accounts WHERE type = :type")
    suspend fun getByType(type: String): List<AccountEntity>

    @Query("SELECT * FROM accounts WHERE mirrorEnabled = 1 AND status = 'active'")
    suspend fun getActiveMirrorAccounts(): List<AccountEntity>

    @Query("SELECT * FROM accounts WHERE broker = :broker")
    suspend fun getByBroker(broker: String): List<AccountEntity>

    @Query("SELECT * FROM accounts ORDER BY createdAt DESC LIMIT :limit OFFSET :offset")
    suspend fun getAllPaged(limit: Int, offset: Int): List<AccountEntity>

    @Query("SELECT COUNT(*) FROM accounts WHERE type = :type")
    suspend fun countByType(type: String): Int

    @Query("SELECT COUNT(*) FROM accounts")
    suspend fun countAll(): Int
}