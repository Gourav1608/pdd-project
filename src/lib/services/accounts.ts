import { AccountModel } from '@/lib/db/models';
import { OrderModel } from '@/lib/db/models';
import { TradeLogModel } from '@/lib/db/models';
import connectDB from '@/lib/db/connect';
import type { IAccount, AccountType, AccountStatus, ApiResponse, PaginatedResponse } from '@/lib/types';

export interface CreateAccountInput {
  accountId: string;
  name: string;
  type: AccountType;
  broker: string;
  brokerAccountId: string;
  apiCredentials: {
    apiKey: string;
    apiSecret: string;
    server?: string;
  };
  capital: number;
  leverage?: number;
  currency?: string;
  riskSettings?: Partial<IAccount['riskSettings']>;
  mirrorConfig?: Partial<IAccount['mirrorConfig']>;
}

export interface UpdateAccountInput {
  name?: string;
  status?: AccountStatus;
  capital?: number;
  leverage?: number;
  riskSettings?: Partial<IAccount['riskSettings']>;
  mirrorConfig?: Partial<IAccount['mirrorConfig']>;
  apiCredentials?: Partial<IAccount['apiCredentials']>;
}

export interface AccountFilters {
  type?: AccountType;
  status?: AccountStatus;
  broker?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

class AccountService {
  async initialize() {
    await connectDB();
  }

  async createAccount(input: CreateAccountInput): Promise<ApiResponse<IAccount>> {
    try {
      // Check for duplicate accountId
      const existing = await AccountModel.findOne({ accountId: input.accountId.toUpperCase() });
      if (existing) {
        return {
          success: false,
          error: { code: 'DUPLICATE_ACCOUNT', message: 'Account ID already exists' },
        };
      }

      // Check for duplicate broker account
      const existingBroker = await AccountModel.findOne({
        broker: input.broker,
        brokerAccountId: input.brokerAccountId,
      });
      if (existingBroker) {
        return {
          success: false,
          error: { code: 'DUPLICATE_BROKER_ACCOUNT', message: 'Broker account already registered' },
        };
      }

      const account = await AccountModel.create({
        ...input,
        accountId: input.accountId.toUpperCase(),
        status: 'pending',
        availableMargin: input.capital,
        usedMargin: 0,
        equity: input.capital,
        balance: input.capital,
        leverage: input.leverage || 100,
        currency: input.currency || 'USD',
        riskSettings: {
          maxSlippagePips: 3,
          minLotSize: 0.01,
          lotStep: 0.01,
          marginBufferPercent: 10,
          ...input.riskSettings,
        },
        mirrorConfig: {
          isEnabled: input.type === 'child',
          capitalRatio: 100,
          useFixedLot: false,
          maxPositions: 100,
          ...input.mirrorConfig,
        },
      });

      return {
        success: true,
        data: account.toSafeObject() as any,
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'CREATE_FAILED',
          message: error instanceof Error ? error.message : 'Failed to create account',
        },
      };
    }
  }

  async getAccount(accountId: string): Promise<ApiResponse<IAccount | null>> {
    try {
      const account = await AccountModel.findOne({ accountId: accountId.toUpperCase() });
      if (!account) {
        return { success: true, data: null };
      }
      return { success: true, data: account.toSafeObject() as any };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch account' },
      };
    }
  }

  async getAccounts(filters: AccountFilters = {}): Promise<PaginatedResponse<IAccount>> {
    try {
      const {
        type,
        status,
        broker,
        search,
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = filters;

      const query: Record<string, unknown> = {};

      if (type) query.type = type;
      if (status) query.status = status;
      if (broker) query.broker = broker;
      if (search) {
        query.$or = [
          { accountId: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } },
          { brokerAccountId: { $regex: search, $options: 'i' } },
        ];
      }

      const sort: Record<string, 1 | -1> = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

      const [accounts, total] = await Promise.all([
        AccountModel.find(query)
          .sort(sort)
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        AccountModel.countDocuments(query),
      ]);

      return {
        success: true,
        data: accounts.map(a => {
          const { apiCredentials, ...rest } = a;
          return rest;
        }) as unknown as IAccount[],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch accounts' },
        data: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      };
    }
  }

  async updateAccount(accountId: string, input: UpdateAccountInput): Promise<ApiResponse<IAccount>> {
    try {
      const updateData: Record<string, unknown> = {};

      if (input.name) updateData.name = input.name;
      if (input.status) updateData.status = input.status;
      if (input.capital !== undefined) {
        updateData.capital = input.capital;
        updateData.availableMargin = input.capital;
        updateData.equity = input.capital;
        updateData.balance = input.capital;
      }
      if (input.leverage) updateData.leverage = input.leverage;

      if (input.riskSettings) {
        Object.keys(input.riskSettings).forEach(key => {
          updateData[`riskSettings.${key}`] = (input.riskSettings as Record<string, unknown>)[key];
        });
      }

      if (input.mirrorConfig) {
        Object.keys(input.mirrorConfig).forEach(key => {
          updateData[`mirrorConfig.${key}`] = (input.mirrorConfig as Record<string, unknown>)[key];
        });
      }

      if (input.apiCredentials) {
        Object.keys(input.apiCredentials).forEach(key => {
          updateData[`apiCredentials.${key}`] = (input.apiCredentials as Record<string, unknown>)[key];
        });
      }

      const account = await AccountModel.findOneAndUpdate(
        { accountId: accountId.toUpperCase() },
        { $set: updateData },
        { new: true, runValidators: true }
      );

      if (!account) {
        return { success: false, error: { code: 'NOT_FOUND', message: 'Account not found' } };
      }

      return { success: true, data: account.toSafeObject() as any };
    } catch (error) {
      return {
        success: false,
        error: { code: 'UPDATE_FAILED', message: error instanceof Error ? error.message : 'Failed to update account' },
      };
    }
  }

  async deleteAccount(accountId: string): Promise<ApiResponse<boolean>> {
    try {
      const account = await AccountModel.findOne({ accountId: accountId.toUpperCase() });
      if (!account) {
        return { success: false, error: { code: 'NOT_FOUND', message: 'Account not found' } };
      }

      // Check if account has associated orders
      const orderCount = await OrderModel.countDocuments({
        $or: [{ masterAccountId: accountId }, { childAccountId: accountId }],
      });

      if (orderCount > 0) {
        return {
          success: false,
          error: {
            code: 'HAS_DEPENDENCIES',
            message: `Cannot delete account with ${orderCount} associated orders. Archive instead.`,
          },
        };
      }

      await AccountModel.deleteOne({ accountId: accountId.toUpperCase() });
      return { success: true, data: true };
    } catch (error) {
      return {
        success: false,
        error: { code: 'DELETE_FAILED', message: error instanceof Error ? error.message : 'Failed to delete account' },
      };
    }
  }

  async updateBalance(
    accountId: string,
    balance: number,
    equity: number,
    availableMargin: number,
    usedMargin: number
  ): Promise<ApiResponse<IAccount>> {
    try {
      const account = await AccountModel.findOneAndUpdate(
        { accountId: accountId.toUpperCase() },
        {
          $set: {
            balance,
            equity,
            availableMargin,
            usedMargin,
            'metadata.lastSyncAt': new Date(),
          },
        },
        { new: true }
      );

      if (!account) {
        return { success: false, error: { code: 'NOT_FOUND', message: 'Account not found' } };
      }

      return { success: true, data: account.toSafeObject() as any };
    } catch (error) {
      return {
        success: false,
        error: { code: 'UPDATE_FAILED', message: error instanceof Error ? error.message : 'Failed to update balance' },
      };
    }
  }

  async getMasterAccounts(): Promise<ApiResponse<IAccount[]>> {
    try {
      const accounts = await AccountModel.find({ type: 'master', status: 'active' })
        .sort({ createdAt: -1 })
        .lean();

      return {
        success: true,
        data: accounts.map(a => {
          const { apiCredentials, ...rest } = a;
          return rest;
        }) as unknown as IAccount[],
      };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch master accounts' },
        data: [],
      };
    }
  }

  async getChildAccounts(masterAccountId?: string): Promise<ApiResponse<IAccount[]>> {
    try {
      const query: Record<string, unknown> = { type: 'child' };
      if (masterAccountId) {
        // In a real implementation, you'd link children to masters
        // For now, return all active children
        query.status = 'active';
      }

      const accounts = await AccountModel.find(query)
        .sort({ createdAt: -1 })
        .lean();

      return {
        success: true,
        data: accounts.map(a => {
          const { apiCredentials, ...rest } = a;
          return rest;
        }) as unknown as IAccount[],
      };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch child accounts' },
        data: [],
      };
    }
  }

  async getAccountMetrics(accountId: string): Promise<ApiResponse<{
    totalTrades: number;
    totalVolume: number;
    totalPnl: number;
    winRate: number;
    avgWin: number;
    avgLoss: number;
    maxDrawdown: number;
    currentDrawdown: number;
  }>> {
    try {
      const account = await AccountModel.findOne({ accountId: accountId.toUpperCase() });
      if (!account) {
        return { success: false, error: { code: 'NOT_FOUND', message: 'Account not found' }, data: null as any };
      }

      const trades = await TradeLogModel.find({ accountId }).lean();

      const totalTrades = trades.length;
      const totalVolume = trades.reduce((sum, t) => sum + t.quantity * t.price, 0);
      const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0);
      const winningTrades = trades.filter(t => t.pnl > 0);
      const losingTrades = trades.filter(t => t.pnl < 0);

      const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;
      const avgWin = winningTrades.length > 0
        ? winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length
        : 0;
      const avgLoss = losingTrades.length > 0
        ? losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length
        : 0;

      // Calculate drawdown
      let peak = account.balance;
      let maxDrawdown = 0;
      let currentDrawdown = 0;

      for (const trade of trades.sort((a, b) => a.executedAt.getTime() - b.executedAt.getTime())) {
        peak = Math.max(peak, trade.pnl + account.balance);
        const drawdown = ((peak - (trade.pnl + account.balance)) / peak) * 100;
        maxDrawdown = Math.max(maxDrawdown, drawdown);
      }
      currentDrawdown = account.balance > 0
        ? ((peak - account.equity) / peak) * 100
        : 0;

      return {
        success: true,
        data: {
          totalTrades,
          totalVolume,
          totalPnl,
          winRate,
          avgWin,
          avgLoss,
          maxDrawdown,
          currentDrawdown,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch metrics' },
        data: null as any,
      };
    }
  }

  async enableMirroring(accountId: string, config?: Partial<IAccount['mirrorConfig']>): Promise<ApiResponse<IAccount>> {
    return this.updateAccount(accountId, {
      mirrorConfig: {
        isEnabled: true,
        ...config,
      },
    });
  }

  async disableMirroring(accountId: string): Promise<ApiResponse<IAccount>> {
    return this.updateAccount(accountId, {
      mirrorConfig: { isEnabled: false },
    });
  }
}

export const accountService = new AccountService();
export default accountService;