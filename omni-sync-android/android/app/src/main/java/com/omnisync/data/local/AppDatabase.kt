package com.omnisync.data.local

import androidx.room.Database
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.omnisync.data.local.entity.AccountEntity
import com.omnisync.data.local.entity.OrderEntity
import com.omnisync.data.local.entity.KillSwitchEventEntity
import com.omnisync.data.local.entity.TradeLogEntity
import com.omnisync.data.local.converter.Converters

@Database(
    entities = [
        AccountEntity::class,
        OrderEntity::class,
        KillSwitchEventEntity::class,
        TradeLogEntity::class,
    ],
    version = 1,
    exportSchema = true,
)
@TypeConverters(Converters::class)
abstract class AppDatabase : RoomDatabase() {
    abstract fun accountDao(): AccountDao
    abstract fun orderDao(): OrderDao
    abstract fun killSwitchDao(): KillSwitchDao
    abstract fun tradeLogDao(): TradeLogDao
}