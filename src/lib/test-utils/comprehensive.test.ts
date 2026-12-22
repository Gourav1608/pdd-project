import {
  calculateChildQuantity,
  validateOrderRisk,
} from '@/lib/utils/sizing';
import {
  accountIdSchema,
  killSwitchTriggerSchema,
  orderSchema,
  paginationSchema,
  updateAccountSchema,
} from '@/lib/utils/validation';
import type { IAccount } from '@/lib/types';

describe('Sizing unit tests — 500 deterministic scenarios', () => {
  for (let index = 1; index <= 500; index += 1) {
    test(`SIZ-${String(index).padStart(4, '0')} calculates a valid stepped child quantity`, () => {
      const masterQuantity = 1 + (index % 100) / 100;
      const masterCapital = 10_000 + (index % 17) * 250;
      const childCapital = masterCapital * (0.2 + (index % 9) * 0.1);
      const capitalRatio = 20 + (index % 9) * 10;
      const currentPrice = 1.05 + (index % 21) / 100;
      const expectedRaw = masterQuantity * (childCapital / masterCapital) * (capitalRatio / 100);

      const result = calculateChildQuantity({
        masterQuantity,
        masterCapital,
        childCapital,
        capitalRatio,
        minLotSize: 0.01,
        lotStep: 0.01,
        marginBufferPercent: 10,
        availableMargin: 1_000_000_000,
        leverage: 100,
        symbol: 'EURUSD',
        side: index % 2 === 0 ? 'buy' : 'sell',
        currentPrice,
      });

      expect(result.isValid).toBe(true);
      expect(result.rawChildQuantity).toBeCloseTo(expectedRaw, 8);
      expect(result.adjustedChildQuantity).toBeGreaterThanOrEqual(0.01);
      expect(result.adjustedChildQuantity).toBeLessThanOrEqual(expectedRaw + 1e-8);
      expect(result.adjustedChildQuantity).toBeCloseTo(
        Math.floor(expectedRaw / 0.01 + 1e-10) * 0.01,
        8,
      );
      expect(result.marginRequired).toBeGreaterThan(0);
    });
  }
});

describe('Risk/API unit tests — 500 deterministic scenarios', () => {
  for (let index = 1; index <= 500; index += 1) {
    test(`RISK-${String(index).padStart(4, '0')} applies symbol and slippage rules`, () => {
      const blockedCase = index % 2 === 0;
      const limit = 1 + Math.floor((index - 1) / 50);
      const shift = (Math.floor((index - 1) / 2) % 25 - 12) * 0.5;
      const pips = shift === 0 ? 0 : shift + Math.sign(shift) * 0.125;
      const symbol = blockedCase ? 'BTCUSD' : 'EURUSD';
      const account = {
        _id: `test-${index}`,
        accountId: `CHILD_${index}`,
        name: `Test child ${index}`,
        type: 'child',
        status: 'active',
        broker: 'test-broker',
        brokerAccountId: `BROKER_${index}`,
        apiCredentials: { apiKey: 'not-a-real-key', apiSecret: 'not-a-real-secret' },
        capital: 100_000,
        availableMargin: 50_000,
        usedMargin: 10_000,
        equity: 100_000,
        balance: 100_000,
        leverage: 100,
        currency: 'USD',
        riskSettings: {
          maxSlippagePips: limit,
          minLotSize: 0.01,
          lotStep: 0.01,
          marginBufferPercent: 10,
        },
        mirrorConfig: {
          isEnabled: true,
          capitalRatio: 100,
          useFixedLot: false,
          maxPositions: 10,
          allowedSymbols: ['EURUSD', 'BTCUSD'],
          blockedSymbols: blockedCase ? ['BTCUSD'] : [],
        },
        metadata: {
          createdAt: new Date('2025-01-01T00:00:00Z'),
          updatedAt: new Date('2025-01-01T00:00:00Z'),
          totalTrades: 0,
          totalVolume: 0,
          totalPnl: 0,
        },
      } as IAccount;
      const order = { symbol, side: 'buy' as const, quantity: 0.1, price: 1.1 };
      const currentPrice = order.price + pips * (blockedCase ? 0.01 : 0.0001);
      const result = validateOrderRisk(order, account, currentPrice);
      const breached = Math.abs(pips) > limit;
      expect(result.valid).toBe(!blockedCase && !breached);
      expect(result.errors.includes('Symbol BTCUSD is blocked')).toBe(blockedCase);
      expect(result.errors.some(error => error.startsWith('Slippage'))).toBe(breached);
      expect(result.warnings.length).toBe(!breached && Math.abs(pips) > limit * 0.8 ? 1 : 0);
    });
  }
});

describe('Input validation tests — 500 deterministic scenarios', () => {
  for (let index = 1; index <= 500; index += 1) {
    test(`VAL-${String(index).padStart(4, '0')} validates schema case ${index}`, () => {
      switch (index % 4) {
        case 0: {
          const parsed = accountIdSchema.safeParse(`ACCOUNT_${String(index).padStart(4, '0')}`);
          expect(parsed.success).toBe(true);
          break;
        }
        case 1: {
          const parsed = accountIdSchema.safeParse(`account ${index}`);
          expect(parsed.success).toBe(false);
          break;
        }
        case 2: {
          const parsed = orderSchema.safeParse({
            masterOrderId: `ORDER_${index}`,
            masterAccountId: `MASTER_${index}`,
            symbol: 'eurusd',
            side: index % 2 === 0 ? 'buy' : 'sell',
            type: 'market',
            quantity: 0.1 + (index % 10) / 100,
            price: 1.1 + (index % 50) / 10_000,
          });
          expect(parsed.success).toBe(true);
          if (parsed.success) expect(parsed.data.symbol).toBe('EURUSD');
          break;
        }
        default: {
          const patch = { riskSettings: { dailyLossLimit: index }, mirrorConfig: { maxPositions: index } };
          expect(updateAccountSchema.parse(patch)).toEqual(patch);
          const parsed = paginationSchema.safeParse({ page: index, limit: 101 + index });
          expect(parsed.success).toBe(false);
        }
      }
    });
  }
});

describe('Kill-switch schema tests', () => {
  const reasons = ['manual', 'slippage_breach', 'margin_breach', 'system_error', 'max_drawdown'];
  for (const reason of reasons) {
    for (const userLength of [0, 1, 2, 8, 12, 32, 64, 99, 100, 101]) {
      for (const length of [0, 1, 2, 20, 499, 500, 501, 502, 600, 1000]) {
        test(`KILL-${reason} user=${userLength} description=${length}`, () => {
          const input = {
            triggeredBy: 'u'.repeat(userLength),
            reason,
            description: 'x'.repeat(length),
            masterAccountId: 'MASTER_001',
          };
          expect(killSwitchTriggerSchema.safeParse(input).success).toBe(
            userLength > 0 && userLength <= 100 && length > 0 && length <= 500
          );
          expect(killSwitchTriggerSchema.safeParse({ ...input, reason: 'unknown' }).success).toBe(false);
        });
      }
    }
  }
});
