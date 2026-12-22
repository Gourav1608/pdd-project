package com.omnisync.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.omnisync.data.local.entity.OrderEntity

@Dao
interface OrderDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(order: OrderEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(orders: List<OrderEntity>)

    @Update
    suspend fun update(order: OrderEntity): Int

    @Query("SELECT * FROM orders WHERE id = :id")
    suspend fun getById(id: Int): OrderEntity?

    @Query("SELECT * FROM orders WHERE masterOrderId = :masterOrderId")
    suspend fun getByMasterOrderId(masterOrderId: String): OrderEntity?

    @Query("SELECT * FROM orders WHERE masterAccountId = :masterAccountId ORDER BY createdAt DESC")
    suspend fun getByMasterAccount(masterAccountId: Int): List<OrderEntity>

    @Query("SELECT * FROM orders WHERE childAccountId = :childAccountId ORDER BY createdAt DESC")
    suspend fun getByChildAccount(childAccountId: Int): List<OrderEntity>

    @Query("SELECT * FROM orders WHERE status = :status ORDER BY createdAt DESC")
    suspend fun getByStatus(status: String): List<OrderEntity>

    @Query("SELECT * FROM orders WHERE mirrorMode = :mirrorMode ORDER BY createdAt DESC")
    suspend fun getByMirrorMode(mirrorMode: String): List<OrderEntity>

    @Query("SELECT * FROM orders ORDER BY createdAt DESC LIMIT :limit OFFSET :offset")
    suspend fun getAllPaged(limit: Int, offset: Int): List<OrderEntity>

    @Query("SELECT COUNT(*) FROM orders WHERE status = :status")
    suspend fun countByStatus(status: String): Int

    @Query("SELECT COUNT(*) FROM orders WHERE masterAccountId = :masterAccountId")
    suspend fun countByMasterAccount(masterAccountId: Int): Int
}