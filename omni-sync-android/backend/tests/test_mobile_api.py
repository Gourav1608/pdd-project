import pytest
from app.schemas.account import RiskSettingsBase, MirrorConfigBase
from pydantic import ValidationError


@pytest.mark.parametrize("limit", [0, 1, 10, 20, 50, 99, 100, 101])
@pytest.mark.parametrize("page", [-1, 0, 1, 2, 3, 100])
@pytest.mark.parametrize("resource", ["accounts", "orders"])
async def test_pagination(async_client, resource, page, limit):
    response = await async_client.get(f"/api/v1/{resource}", params={"page": page, "limit": limit})
    if page < 1 or not 1 <= limit <= 100:
        assert response.status_code == 422
    else:
        assert response.status_code == 200
        body = response.json()
        assert body["data"] == []
        assert body["pagination"] == dict(page=page, limit=limit, total=0, total_pages=0)


@pytest.mark.parametrize("reason", ["manual", "margin_breach", "slippage_breach", "max_drawdown", "system_error"])
@pytest.mark.parametrize("length", [0, 1, 2, 18, 99, 100, 101, 499, 500, 501])
@pytest.mark.parametrize("field", ["description", "triggered_by"])
async def test_halt_cycle(async_client, reason, length, field):
    base = "/api/v1/kill-switch"
    payload = dict(description="Test", triggered_by="CI", master_account_id="SIM", reason=reason)
    payload[field] = "x" * length
    response = await async_client.post(base + "/trigger", json=payload)
    if not 1 <= length <= (500 if field == "description" else 100):
        assert response.status_code == 422
        assert not (await async_client.get(base + "/status")).json()["active"]
        return
    assert response.status_code == 201
    state = (await async_client.get(base + "/status")).json()
    assert state["active"] and state["last_reason"] == reason
    assert (await async_client.post(base + "/trigger", json=payload)).status_code == 409
    order = dict(master_order_id="SIM", master_account_id="SIM", symbol="EURUSD",
                 side="buy", type="market", quantity=1, price=1, mirror_mode="simulation")
    assert (await async_client.post("/api/v1/orders/mirror", json=order)).status_code == 409
    assert (await async_client.post(base + "/reset?reset_by=CI")).status_code == 200
    assert not (await async_client.get(base + "/status")).json()["active"]
    assert (await async_client.post(base + "/reset?reset_by=CI")).status_code == 409


@pytest.mark.parametrize("value", [-1, 0, 1, 2, 5, 10, 20, 49, 50, 75, 80, 95, 99, 100, 101])
@pytest.mark.parametrize("step", [0, 0.01, 0.1, 1, 1.01])
@pytest.mark.parametrize("positions", [0, 1, 1000, 1001])
def test_risk_and_mirroring_bounds(value, step, positions):
    risk = dict(max_slippage_pips=value, lot_step=step)
    if 0 <= value <= 100 and 0.01 <= step <= 1:
        parsed = RiskSettingsBase(**risk)
        assert parsed.max_slippage_pips == value and float(parsed.lot_step) == step
    else:
        with pytest.raises(ValidationError):
            RiskSettingsBase(**risk)
    mirror = dict(capital_ratio=value, max_positions=positions)
    if 0 <= value <= 100 and 1 <= positions <= 1000:
        parsed = MirrorConfigBase(**mirror)
        assert parsed.max_positions == positions and parsed.capital_ratio == value
    else:
        with pytest.raises(ValidationError):
            MirrorConfigBase(**mirror)
