package com.omnisync.data.api

import kotlinx.serialization.Serializable
import kotlinx.datetime.LocalDateTime

@Serializable
sealed class AccountType {
    @Serializable data object MASTER : AccountType()
    @Serializable data object CHILD : AccountType()
}

@Serializable
sealed class AccountStatus {
    @Serializable data object ACTIVE : AccountStatus()
    @Serializable data object DISABLED : AccountStatus()
    @Serializable data object PENDING : AccountStatus()
    @Serializable data object ERROR : AccountStatus()
}

@Serializable
sealed class MirrorMode {
    @Serializable data object LIVE : MirrorMode()
    @Serializable data object SIMULATION : MirrorMode()
}

@Serializable
sealed class OrderSide {
    @Serializable data object BUY : OrderSide()
    @Serializable data object SELL : OrderSide()
}

@Serializable
sealed class OrderType {
    @Serializable data object MARKET : OrderType()
    @Serializable data object LIMIT : OrderType()
    @Serializable data object STOP : OrderType()
}

@Serializable
sealed class OrderStatus {
    @Serializable data object PENDING : OrderStatus()
    @Serializable data object FILLED : OrderStatus()
    @Serializable data object REJECTED : OrderStatus()
    @Serializable data object CANCELLED : OrderStatus()
    @Serializable data object SKIPPED_MARGIN : OrderStatus()
    @Serializable data object SKIPPED_SLIPPAGE : OrderStatus()
}

@Serializable
sealed class KillSwitchReason {
    @Serializable data object MANUAL : KillSwitchReason()
    @Serializable data object SLIPPAGE_BREACH : KillSwitchReason()
    @Serializable data object MARGIN_BREACH : KillSwitchReason()
    @Serializable data object SYSTEM_ERROR : KillSwitchReason()
    @Serializable data object MAX_DRAWDOWN : KillSwitchReason()
}

@Serializable
data class RiskSettings(
    val maxSlippagePips: Int = 3,
    val minLotSize: Double = 0.01,
    val lotStep: Double = 0.01,
    val marginBufferPercent: Int = 10,
    val maxDrawdownPercent: Double? = null,
    val dailyLossLimit: Double? = null,
)

@Serializable
data class MirrorConfig(
    val isEnabled: Boolean = false,
    val capitalRatio: Double = 100.0,
    val fixedLotSize: Double? = null,
    val useFixedLot: Boolean = false,
    val maxPositions: Int = 100,
    val allowedSymbols: List<String>? = null,
    val blockedSymbols: List<String>? = null,
)

@Serializable
data class ApiCredentials(
    val apiKey: String,
    val apiSecret: String,
    val server: String? = null,
)

@Serializable
data class Account(
    val id: Int,
    val accountId: String,
    val name: String,
    val type: AccountType,
    val status: AccountStatus,
    val broker: String,
    val brokerAccountId: String,
    val capital: Double,
    val availableMargin: Double,
    val usedMargin: Double,
    val equity: Double,
    val balance: Double,
    val leverage: Int = 100,
    val currency: String = "USD",
    val riskSettings: RiskSettings,
    val mirrorConfig: MirrorConfig,
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime,
    val lastSyncAt: LocalDateTime? = null,
    val lastError: String? = null,
    val totalTrades: Int = 0,
    val totalVolume: Double = 0.0,
    val totalPnl: Double = 0.0,
)

@Serializable
data class PaginatedAccountsResponse(
    val success: Boolean,
    val data: List<Account>,
    val error: String? = null,
    val pagination: Pagination,
)

@Serializable
data class Pagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    val totalPages: Int,
)

@Serializable
data class CreateAccountRequest(
    val accountId: String,
    val name: String,
    val type: AccountType,
    val broker: String,
    val brokerAccountId: String,
    val apiCredentials: ApiCredentials,
    val capital: Double,
    val leverage: Int? = 100,
    val currency: String? = "USD",
    val riskSettings: RiskSettings? = null,
    val mirrorConfig: MirrorConfig? = null,
)

@Serializable
data class UpdateAccountRequest(
    val name: String? = null,
    val status: AccountStatus? = null,
    val capital: Double? = null,
    val leverage: Int? = null,
    val riskSettings: RiskSettings? = null,
    val mirrorConfig: MirrorConfig? = null,
    val apiCredentials: ApiCredentials? = null,
)

@Serializable
data class AccountBalanceUpdate(
    val balance: Double,
    val equity: Double,
    val availableMargin: Double,
    val usedMargin: Double,
)

@Serializable
data class OrderSide(
    val BUY: OrderSide = OrderSide.BUY,
    val SELL: OrderSide = OrderSide.SELL,
) {
    companion object {
        val BUY = OrderSide()
        val SELL = OrderSide()
    }
}

@Serializable
sealed class OrderType {
    @Serializable data object MARKET : OrderType()
    @Serializable data object LIMIT : OrderType()
    @Serializable data object STOP : OrderType()
}

@Serializable
sealed class OrderStatus {
    @Serializable data object PENDING : OrderStatus()
    @Serializable data object FILLED : OrderStatus()
    @Serializable data object REJECTED : OrderStatus()
    @Serializable data object CANCELLED : OrderStatus()
    @Serializable data object SKIPPED_MARGIN : OrderStatus()
    @Serializable data object SKIPPED_SLIPPAGE : OrderStatus()
}

@Serializable
sealed class MirrorMode {
    @Serializable data object LIVE : MirrorMode()
    @Serializable data object SIMULATION : MirrorMode()
}

@Serializable
data class MasterOrderInput(
    val masterOrderId: String,
    val masterAccountId: String,
    val symbol: String,
    val side: OrderSide,
    val type: OrderType,
    val quantity: Double,
    val price: Double,
    val mirrorMode: MirrorMode = MirrorMode.SIMULATION,
)

@Serializable
data class ChildOrderResult(
    val childAccountId: String,
    val success: Boolean,
    val orderId: String? = null,
    val childOrderId: String? = null,
    val quantity: Double,
    val price: Double? = null,
    val status: String,
    val error: String? = null,
    val slippagePips: Double? = null,
)

@Serializable
data class SimulationResult(
    val masterOrder: MasterOrderSummary,
    val childAccounts: List<ChildAccountSimulation>,
    val summary: SimulationSummary,
)

@Serializable
data class MasterOrderSummary(
    val symbol: String,
    val side: OrderSide,
    val quantity: Double,
    val price: Double,
)

@Serializable
data class ChildAccountSimulation(
    val accountId: String,
    val accountName: String,
    val capitalRatio: Double,
    val calculatedQuantity: Double,
    val marginRequired: Double,
    val availableMargin: Double,
    val wouldExecute: Boolean,
    val rejectionReason: String? = null,
    val estimatedSlippagePips: Double,
)

@Serializable
data class SimulationSummary(
    val totalChildren: Int,
    val wouldExecute: Int,
    val wouldReject: Int,
    val totalVolume: Double,
    val totalMarginRequired: Double,
)

@Serializable
data class Order(
    val id: Int,
    val masterOrderId: String,
    val childOrderId: String?,
    val masterAccountId: String,
    val childAccountId: String?,
    val symbol: String,
    val side: OrderSide,
    val type: OrderType,
    val masterQuantity: Double,
    val childQuantity: Double,
    val masterPrice: Double,
    val childPrice: Double?,
    val slippagePips: Double? = null,
    val status: OrderStatus,
    val mirrorMode: MirrorMode,
    val executedAt: LocalDateTime? = null,
    val filledAt: LocalDateTime? = null,
    val rejectedReason: String? = null,
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime,
)

@Serializable
data class PaginatedOrdersResponse(
    val success: Boolean,
    val data: List<Order>,
    val error: String? = null,
    val pagination: Pagination,
)

@Serializable
data class KillSwitchStatus(
    val active: Boolean,
    val lastTriggeredAt: LocalDateTime? = null,
    val lastReason: String? = null,
    val lastTriggeredBy: String? = null,
    val totalActivations: Int = 0,
)

@Serializable
data class KillSwitchTriggerRequest(
    val triggeredBy: String,
    val reason: String,
    val description: String,
    val masterAccountId: String,
)

@Serializable
data class KillSwitchTriggerResponse(
    val success: Boolean,
    val data: KillSwitchStatus? = null,
    val error: String? = null,
)

@Serializable
data class KillSwitchHistoryEvent(
    val id: Int,
    val triggeredAt: LocalDateTime,
    val triggeredBy: String,
    val reason: String,
    val description: String,
    val affectedAccounts: String,
    val activeOrdersCancelled: Int,
)

@Serializable
data class KillSwitchHistoryResponse(
    val success: Boolean,
    val data: List<KillSwitchHistoryEvent>,
    val error: String? = null,
)

@Serializable
data class KillSwitchStats(
    val totalActivations: Int,
    val currentlyActive: Boolean,
    val lastTriggeredAt: LocalDateTime? = null,
    val lastReason: String? = null,
)

@Serializable
data class KillSwitchStatsResponse(
    val success: Boolean,
    val data: KillSwitchStats,
    val error: String? = null,
)

@Serializable
data class Pagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    val totalPages: Int,
)

@Serializable
data class MasterOrderSummary(
    val masterOrderId: String,
    val status: String,
)