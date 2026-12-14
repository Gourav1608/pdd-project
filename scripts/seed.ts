import connectDB from '@/lib/db/connect';
import { AccountModel } from '@/lib/db/models';
import { OrderModel } from '@/lib/db/models';
import { TradeLogModel } from '@/lib/db/models';
import { KillSwitchEventModel } from '@/lib/db/models';
import type { IAccount } from '@/lib/types';

async function seed() {
  console.log('[Seed] Starting database seed...');

  await connectDB();

  // Clear existing data (optional - comment out for production)
  // await Promise.all([
  //   AccountModel.deleteMany({}),
  //   OrderModel.deleteMany({}),
  //   TradeLogModel.deleteMany({}),
  //   KillSwitchEventModel.deleteMany({}),
  // ]);

  // Create master account
  const masterAccount = await AccountModel.findOneAndUpdate(
    { accountId: 'MASTER_001' },
    {
      $setOnInsert: {
        accountId: 'MASTER_001',
        name: 'Primary Master Account',
        type: 'master',
        status: 'active',
        broker: 'IC Markets',
        brokerAccountId: '12345678',
        apiCredentials: {
          apiKey: 'master_api_key_placeholder',
          apiSecret: 'master_api_secret_placeholder',
          server: 'ICMarkets-Demo',
        },
        capital: 100000,
        availableMargin: 100000,
        usedMargin: 0,
        equity: 100000,
        balance: 100000,
        leverage: 100,
        currency: 'USD',
        riskSettings: {
          maxSlippagePips: 3,
          minLotSize: 0.01,
          lotStep: 0.01,
          marginBufferPercent: 10,
          maxDrawdownPercent: 20,
          dailyLossLimit: 5000,
        },
        mirrorConfig: {
          isEnabled: false,
          capitalRatio: 100,
          useFixedLot: false,
          maxPositions: 100,
        },
        metadata: {
          totalTrades: 0,
          totalVolume: 0,
          totalPnl: 0,
        },
      },
    },
    { upsert: true, new: true }
  );

  console.log('[Seed] Master account created:', masterAccount.accountId);

  // Create child accounts
  const childAccounts: Partial<IAccount>[] = [
    {
      accountId: 'CHILD_001',
      name: 'Child Account 1 - Conservative',
      type: 'child',
      status: 'active',
      broker: 'IC Markets',
      brokerAccountId: '87654321',
      apiCredentials: {
        apiKey: 'child1_api_key_placeholder',
        apiSecret: 'child1_api_secret_placeholder',
        server: 'ICMarkets-Demo',
      },
      capital: 25000,
      availableMargin: 25000,
      usedMargin: 0,
      equity: 25000,
      balance: 25000,
      leverage: 100,
      currency: 'USD',
      riskSettings: {
        maxSlippagePips: 2,
        minLotSize: 0.01,
        lotStep: 0.01,
        marginBufferPercent: 15,
        maxDrawdownPercent: 15,
        dailyLossLimit: 1000,
      },
      mirrorConfig: {
        isEnabled: true,
        capitalRatio: 100,
        useFixedLot: false,
        maxPositions: 50,
        allowedSymbols: ['EURUSD', 'GBPUSD', 'XAUUSD'],
      },
    },
    {
      accountId: 'CHILD_002',
      name: 'Child Account 2 - Aggressive',
      type: 'child',
      status: 'active',
      broker: 'Pepperstone',
      brokerAccountId: '11223344',
      apiCredentials: {
        apiKey: 'child2_api_key_placeholder',
        apiSecret: 'child2_api_secret_placeholder',
        server: 'Pepperstone-Demo',
      },
      capital: 50000,
      availableMargin: 50000,
      usedMargin: 0,
      equity: 50000,
      balance: 50000,
      leverage: 200,
      currency: 'USD',
      riskSettings: {
        maxSlippagePips: 5,
        minLotSize: 0.01,
        lotStep: 0.01,
        marginBufferPercent: 5,
        maxDrawdownPercent: 25,
        dailyLossLimit: 2500,
      },
      mirrorConfig: {
        isEnabled: true,
        capitalRatio: 150,
        useFixedLot: false,
        maxPositions: 100,
      },
    },
    {
      accountId: 'CHILD_003',
      name: 'Child Account 3 - Fixed Lot',
      type: 'child',
      status: 'active',
      broker: 'IC Markets',
      brokerAccountId: '55667788',
      apiCredentials: {
        apiKey: 'child3_api_key_placeholder',
        apiSecret: 'child3_api_secret_placeholder',
        server: 'ICMarkets-Demo',
      },
      capital: 10000,
      availableMargin: 10000,
      usedMargin: 0,
      equity: 10000,
      balance: 10000,
      leverage: 100,
      currency: 'USD',
      riskSettings: {
        maxSlippagePips: 3,
        minLotSize: 0.1,
        lotStep: 0.1,
        marginBufferPercent: 20,
        maxDrawdownPercent: 10,
        dailyLossLimit: 500,
      },
      mirrorConfig: {
        isEnabled: true,
        capitalRatio: 100,
        useFixedLot: true,
        fixedLotSize: 0.1,
        maxPositions: 20,
      },
    },
  ];

  for (const child of childAccounts) {
    await AccountModel.findOneAndUpdate(
      { accountId: child.accountId },
      { $setOnInsert: child },
      { upsert: true, new: true }
    );
    console.log('[Seed] Child account created:', child.accountId);
  }

  // Create sample orders
  const sampleOrders = [
    {
      masterOrderId: 'MO_001',
      masterAccountId: 'MASTER_001',
      childAccountId: 'CHILD_001',
      symbol: 'EURUSD',
      side: 'buy' as const,
      type: 'market' as const,
      masterQuantity: 2.0,
      childQuantity: 0.5,
      masterPrice: 1.0850,
      childPrice: 1.0851,
      slippagePips: 1,
      status: 'filled' as const,
      mirrorMode: 'live' as const,
      executedAt: new Date(Date.now() - 3600000),
      filledAt: new Date(Date.now() - 3590000),
      metadata: {
        capitalRatioUsed: 100,
        marginBefore: 25000,
        marginAfter: 24500,
      },
    },
    {
      masterOrderId: 'MO_002',
      masterAccountId: 'MASTER_001',
      childAccountId: 'CHILD_002',
      symbol: 'EURUSD',
      side: 'buy' as const,
      type: 'market' as const,
      masterQuantity: 2.0,
      childQuantity: 3.0,
      masterPrice: 1.0850,
      childPrice: 1.0849,
      slippagePips: -1,
      status: 'filled' as const,
      mirrorMode: 'live' as const,
      executedAt: new Date(Date.now() - 3600000),
      filledAt: new Date(Date.now() - 3590000),
      metadata: {
        capitalRatioUsed: 150,
        marginBefore: 50000,
        marginAfter: 47000,
      },
    },
    {
      masterOrderId: 'MO_003',
      masterAccountId: 'MASTER_001',
      childAccountId: 'CHILD_003',
      symbol: 'EURUSD',
      side: 'buy' as const,
      type: 'market' as const,
      masterQuantity: 2.0,
      childQuantity: 0.1,
      masterPrice: 1.0850,
      status: 'skipped_margin' as const,
      mirrorMode: 'simulation' as const,
      rejectedReason: 'Insufficient margin: required 1500 (with 20% buffer), available 10000',
      metadata: {
        capitalRatioUsed: 100,
      },
    },
    {
      masterOrderId: 'MO_004',
      masterAccountId: 'MASTER_001',
      childAccountId: 'CHILD_001',
      symbol: 'GBPUSD',
      side: 'sell' as const,
      type: 'limit' as const,
      masterQuantity: 1.5,
      childQuantity: 0.375,
      masterPrice: 1.2650,
      childPrice: 1.2652,
      slippagePips: 2,
      status: 'filled' as const,
      mirrorMode: 'live' as const,
      executedAt: new Date(Date.now() - 7200000),
      filledAt: new Date(Date.now() - 7195000),
      metadata: {
        capitalRatioUsed: 100,
        marginBefore: 24500,
        marginAfter: 24000,
      },
    },
    {
      masterOrderId: 'MO_005',
      masterAccountId: 'MASTER_001',
      childAccountId: 'CHILD_002',
      symbol: 'GBPUSD',
      side: 'sell' as const,
      type: 'limit' as const,
      masterQuantity: 1.5,
      childQuantity: 2.25,
      masterPrice: 1.2650,
      status: 'rejected' as const,
      mirrorMode: 'live' as const,
      rejectedReason: 'Broker rejected order: requote',
      metadata: {
        capitalRatioUsed: 150,
      },
    },
  ];

  for (const order of sampleOrders) {
    await OrderModel.findOneAndUpdate(
      { masterOrderId: order.masterOrderId, childAccountId: order.childAccountId },
      { $setOnInsert: order },
      { upsert: true, new: true }
    );
  }
  console.log('[Seed] Sample orders created');

  // Create sample trade logs
  const sampleTrades = [
    {
      orderId: 'MO_001_CHILD_001',
      accountId: 'CHILD_001',
      accountType: 'child' as const,
      symbol: 'EURUSD',
      side: 'buy' as const,
      quantity: 0.5,
      price: 1.0851,
      commission: 3.5,
      swap: -0.5,
      pnl: 125.50,
      executedAt: new Date(Date.now() - 3590000),
    },
    {
      orderId: 'MO_002_CHILD_002',
      accountId: 'CHILD_002',
      accountType: 'child' as const,
      symbol: 'EURUSD',
      side: 'buy' as const,
      quantity: 3.0,
      price: 1.0849,
      commission: 21,
      swap: -2.5,
      pnl: -89.25,
      executedAt: new Date(Date.now() - 3590000),
    },
    {
      orderId: 'MO_004_CHILD_001',
      accountId: 'CHILD_001',
      accountType: 'child' as const,
      symbol: 'GBPUSD',
      side: 'sell' as const,
      quantity: 0.375,
      price: 1.2652,
      commission: 2.625,
      swap: 0.25,
      pnl: 45.75,
      executedAt: new Date(Date.now() - 7195000),
    },
  ];

  for (const trade of sampleTrades) {
    await TradeLogModel.findOneAndUpdate(
      { orderId: trade.orderId, accountId: trade.accountId },
      { $setOnInsert: trade },
      { upsert: true, new: true }
    );
  }
  console.log('[Seed] Sample trade logs created');

  console.log('[Seed] Database seed completed successfully!');
  process.exit(0);
}

seed().catch((error) => {
  console.error('[Seed] Error:', error);
  process.exit(1);
});