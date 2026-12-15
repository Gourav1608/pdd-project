from abc import ABC, abstractmethod
from dataclasses import dataclass
from decimal import Decimal


@dataclass(frozen=True)
class BrokerPlaceOrder:
    account_id: str
    symbol: str
    side: str
    quantity: Decimal
    price: Decimal


@dataclass(frozen=True)
class BrokerExecution:
    broker_order_id: str
    filled_price: Decimal
    commission: Decimal
    slippage_pips: Decimal


class BrokerAdapter(ABC):
    @abstractmethod
    async def place_order(self, order: BrokerPlaceOrder) -> BrokerExecution:
        raise NotImplementedError

    @abstractmethod
    async def cancel_order(self, broker_order_id: str) -> bool:
        raise NotImplementedError
