package com.omnisync.data.local.converter

import androidx.room.TypeConverter
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.omnisync.data.api.AccountType
import com.omnisync.data.api.AccountStatus
import com.omnisync.data.api.MirrorMode
import com.omnisync.data.api.OrderSide
import com.omnisync.data.api.OrderType
import com.omnisync.data.api.OrderStatus
import com.omnisync.data.api.KillSwitchReason
import kotlinx.datetime.LocalDateTime
import kotlinx.datetime.format.DateTimeFormatter
import kotlinx.datetime.format.DateTimeFormatter.ISO_DATE_TIME
import java.lang.reflect.Type

object Converters {
    private val gson = Gson()
    private val typeListString = object : TypeToken<List<String>>() {}.type

    @TypeConverter
    fun fromLocalDateTime(value: LocalDateTime?): String? {
        return value?.toString() // ISO format by default
    }

    @TypeConverter
    fun toLocalDateTime(value: String?): LocalDateTime? {
        return value?.let { LocalDateTime.parse(it) } // ISO format by default
    }

    @TypeConverter
    fun fromListString(value: List<String>?): String? {
        return value?.let { gson.toJson(it) }
    }

    @TypeConverter
    fun toListString(value: String?): List<String>? {
        return value?.let { gson.fromJson(it, typeListString) }
    }

    @TypeConverter
    fun fromDouble(value: Double?): String? {
        return value?.toString()
    }

    @TypeConverter
    fun toDouble(value: String?): Double? {
        return value?.toDoubleOrNull()
    }

    @TypeConverter
    fun fromAccountType(value: AccountType?): String? = value?.toString()

    @TypeConverter
    fun toAccountType(value: String?): AccountType? = value?.let {
        when (it) {
            "MASTER" -> AccountType.MASTER
            "CHILD" -> AccountType.CHILD
            else -> null
        }
    }

    @TypeConverter
    fun fromAccountStatus(value: AccountStatus?): String? = value?.toString()

    @TypeConverter
    fun toAccountStatus(value: String?): AccountStatus? = value?.let {
        when (it) {
            "ACTIVE" -> AccountStatus.ACTIVE
            "DISABLED" -> AccountStatus.DISABLED
            "PENDING" -> AccountStatus.PENDING
            "ERROR" -> AccountStatus.ERROR
            else -> null
        }
    }

    @TypeConverter
    fun fromMirrorMode(value: MirrorMode?): String? = value?.toString()

    @TypeConverter
    fun toMirrorMode(value: String?): MirrorMode? = value?.let {
        when (it) {
            "LIVE" -> MirrorMode.LIVE
            "SIMULATION" -> MirrorMode.SIMULATION
            else -> null
        }
    }

    @TypeConverter
    fun fromOrderSide(value: OrderSide?): String? = value?.toString()

    @TypeConverter
    fun toOrderSide(value: String?): OrderSide? = value?.let {
        when (it) {
            "BUY" -> OrderSide.BUY
            "SELL" -> OrderSide.SELL
            else -> null
        }
    }

    @TypeConverter
    fun fromOrderType(value: OrderType?): String? = value?.toString()

    @TypeConverter
    fun toOrderType(value: String?): OrderType? = value?.let {
        when (it) {
            "MARKET" -> OrderType.MARKET
            "LIMIT" -> OrderType.LIMIT
            "STOP" -> OrderType.STOP
            else -> null
        }
    }

    @TypeConverter
    fun fromOrderStatus(value: OrderStatus?): String? = value?.toString()

    @TypeConverter
    fun toOrderStatus(value: String?): OrderStatus? = value?.let {
        when (it) {
            "PENDING" -> OrderStatus.PENDING
            "FILLED" -> OrderStatus.FILLED
            "REJECTED" -> OrderStatus.REJECTED
            "CANCELLED" -> OrderStatus.CANCELLED
            "SKIPPED_MARGIN" -> OrderStatus.SKIPPED_MARGIN
            "SKIPPED_SLIPPAGE" -> OrderStatus.SKIPPED_SLIPPAGE
            else -> null
        }
    }

    @TypeConverter
    fun fromKillSwitchReason(value: KillSwitchReason?): String? = value?.toString()

    @TypeConverter
    fun toKillSwitchReason(value: String?): KillSwitchReason? = value?.let {
        when (it) {
            "MANUAL" -> KillSwitchReason.MANUAL
            "SLIPPAGE_BREACH" -> KillSwitchReason.SLIPPAGE_BREACH
            "MARGIN_BREACH" -> KillSwitchReason.MARGIN_BREACH
            "SYSTEM_ERROR" -> KillSwitchReason.SYSTEM_ERROR
            "MAX_DRAWDOWN" -> KillSwitchReason.MAX_DRAWDOWN
            else -> null
        }
    }
}