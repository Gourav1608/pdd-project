from app.brokers.adapter import BrokerAdapter
from app.brokers.simulation import SimulationBrokerAdapter


def get_broker_adapter() -> BrokerAdapter:
    # Live adapters require an explicit broker implementation and verified credentials.
    return SimulationBrokerAdapter()
