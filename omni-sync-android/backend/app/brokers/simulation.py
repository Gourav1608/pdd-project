import secrets
from decimal import Decimal

from app.brokers.adapter import BrokerAdapter, BrokerExecution, BrokerPlaceOrder


class SimulationBrokerAdapter(BrokerAdapter):
    """Deterministic, credential-free adapter for tests and dry-run orders."""

    async def place_order(self, order: BrokerPlaceOrder) -> BrokerExecution:
        return BrokerExecution(
            broker_order_id=f"SIM-{secrets.token_hex(8).upper()}",
            filled_price=order.price,
            commission=order.quantity * Decimal("7"),
            slippage_pips=Decimal("0"),
        )

    async def cancel_order(self, broker_order_id: str) -> bool:
        return broker_order_id.startswith("SIM-")
