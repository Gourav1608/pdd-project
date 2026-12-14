package com.omnisync.data.local.converter

import androidx.room.TypeConverter
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import kotlinx.datetime.LocalDateTime
import kotlinx.datetime.format.DateTimeFormatter
import kotlinx.datetime.format.DateTimeFormatterBuilder
import kotlinx.datetime.format.DateTimeFormatterStyle
import java.lang.reflect.Type

object Converters {
    private val gson = Gson()
    private val dateTimeFormatter = DateTimeFormatter.ISO_DATE_TIME
    private val typeListString = object : TypeToken<List<String>>() {}.type

    @TypeConverter
    fun fromLocalDateTime(value: LocalDateTime?): String? {
        return value?.format(dateTimeFormatter)
    }

    @TypeConverter
    fun toLocalDateTime(value: String?): LocalDateTime? {
        return value?.let { LocalDateTime.parse(it, dateTimeFormatter) }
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
}