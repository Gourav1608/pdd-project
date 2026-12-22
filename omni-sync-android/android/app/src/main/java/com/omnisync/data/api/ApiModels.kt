package com.omnisync.data.api

import com.google.gson.annotations.SerializedName

/** Small transport models matching the FastAPI snake_case response contract. */
data class HealthResponse(
    val status: String = "unknown",
    val service: String = "OMNI-SYNC API",
)

data class AccountListResponse(
    val success: Boolean = false,
    val data: List<AccountDto> = emptyList(),
    val error: String? = null,
    val pagination: PaginationDto? = null,
)

data class PaginationDto(
    val page: Int = 1,
    val limit: Int = 20,
    val total: Int = 0,
    @SerializedName("total_pages") val totalPages: Int = 0,
)

data class AccountDto(
    val id: Int = 0,
    @SerializedName("account_id") val accountId: String = "",
    val name: String = "",
    val type: String = "child",
    val status: String = "pending",
    val broker: String = "",
    @SerializedName("broker_account_id") val brokerAccountId: String = "",
    val capital: Double = 0.0,
    @SerializedName("available_margin") val availableMargin: Double = 0.0,
    @SerializedName("used_margin") val usedMargin: Double = 0.0,
    val equity: Double = 0.0,
    val balance: Double = 0.0,
    val leverage: Int = 100,
    val currency: String = "USD",
)

data class OrderPage(val success: Boolean, val data: List<OrderRow>, val pagination: PaginationDto)
data class OrderRow(
    val id: Int, val masterOrderId: String, val symbol: String, val side: String,
    val status: String, val childQuantity: String, val masterPrice: String,
    val childPrice: String?, val rejectedReason: String?, val createdAt: String
)
data class RiskStatus(val active: Boolean, val totalActivations: Int, val lastReason: String?)
data class RiskResult(val success: Boolean)
data class HaltRequest(
    val triggeredBy: String = "Android simulator",
    val reason: String = "manual",
    val description: String = "Manual pause from Android",
    val masterAccountId: String = "ALL"
)
