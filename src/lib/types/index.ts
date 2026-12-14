export type AccountType = 'master' | 'child';
export type AccountStatus = 'active' | 'disabled' | 'pending' | 'error';
export type OrderStatus = 'pending' | 'filled' | 'rejected' | 'cancelled' | 'skipped_margin' | 'skipped_slippage';
export type OrderSide = 'buy' | 'sell';
export type OrderType = 'market' | 'limit' | 'stop';
export type MirrorMode = 'live' | 'simulation';
export type KillSwitchReason = 'manual' | 'slippage_breach' | 'margin_breach' | 'system_error' | 'max_drawdown';

export interface IAccount {
  _id: string;
  accountId: string;
  name: string;
  type: AccountType;
  status: AccountStatus;
  broker: string;
  brokerAccountId: string;
  apiCredentials: {
    apiKey: string;
    apiSecret: string;
    server?: string;
  };
  capital: number;
  availableMargin: number;
  usedMargin: number;
  equity: number;
  balance: number;
  leverage: number;
  currency: string;
  riskSettings: {
    maxSlippagePips: number;
    minLotSize: number;
    lotStep: number;
    marginBufferPercent: number;
    maxDrawdownPercent?: number;
    dailyLossLimit?: number;
  };
  mirrorConfig?: {
    isEnabled: boolean;
    capitalRatio: number;
    fixedLotSize?: number;
    useFixedLot: boolean;
    maxPositions: number;
    allowedSymbols?: string[];
    blockedSymbols?: string[];
  };
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    lastSyncAt?: Date;
    lastError?: string;
    totalTrades: number;
    totalVolume: number;
    totalPnl: number;
  };
}

export interface IOrder {
  _id: string;
  masterOrderId: string;
  childOrderId?: string;
  masterAccountId: string;
  childAccountId?: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  masterQuantity: number;
  childQuantity: number;
  masterPrice: number;
  childPrice?: number;
  slippagePips?: number;
  status: OrderStatus;
  mirrorMode: MirrorMode;
  executedAt?: Date;
  filledAt?: Date;
  rejectedReason?: string;
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    brokerResponse?: Record<string, unknown>;
    capitalRatioUsed: number;
    marginBefore?: number;
    marginAfter?: number;
  };
}

export interface IKillSwitchEvent {
  _id: string;
  triggeredAt: Date;
  triggeredBy: string;
  reason: KillSwitchReason;
  description: string;
  affectedAccounts: string[];
  activeOrdersCancelled: number;
  metadata: {
    masterAccountId: string;
    systemState: Record<string, unknown>;
  };
}

export interface ITradeLog {
  _id: string;
  orderId: string;
  accountId: string;
  accountType: AccountType;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  commission: number;
  swap: number;
  pnl: number;
  executedAt: Date;
  metadata: Record<string, unknown>;
}

export interface ISizingCalculation {
  masterQuantity: number;
  masterCapital: number;
  childCapital: number;
  capitalRatio: number;
  rawChildQuantity: number;
  adjustedChildQuantity: number;
  minLotSize: number;
  lotStep: number;
  marginRequired: number;
  availableMargin: number;
  marginBufferPercent: number;
  isValid: boolean;
  validationErrors: string[];
  warnings: string[];
}

export interface DashboardMetrics {
  totalMasterAccounts: number;
  totalChildAccounts: number;
  activeMirroring: number;
  totalVolume24h: number;
  totalPnl24h: number;
  pendingOrders: number;
  filledOrders24h: number;
  rejectedOrders24h: number;
  killSwitchActive: boolean;
}

export interface RealTimeOrderUpdate {
  orderId: string;
  masterOrderId: string;
  childAccountId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  status: OrderStatus;
  timestamp: Date;
  slippagePips?: number;
}

export interface AccountBalanceUpdate {
  accountId: string;
  balance: number;
  equity: number;
  availableMargin: number;
  usedMargin: number;
  timestamp: Date;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type WebSocketMessageType =
  | 'order_update'
  | 'balance_update'
  | 'kill_switch'
  | 'account_status'
  | 'system_alert'
  | 'heartbeat';

export interface WebSocketMessage<T = unknown> {
  type: WebSocketMessageType;
  payload: T;
  timestamp: string;
}

export interface SimulationResult {
  masterOrder: {
    symbol: string;
    side: OrderSide;
    quantity: number;
    price: number;
  };
  childAccounts: Array<{
    accountId: string;
    accountName: string;
    capitalRatio: number;
    calculatedQuantity: number;
    marginRequired: number;
    availableMargin: number;
    wouldExecute: boolean;
    rejectionReason?: string;
    estimatedSlippagePips: number;
  }>;
  summary: {
    totalChildren: number;
    wouldExecute: number;
    wouldReject: number;
    totalVolume: number;
    totalMarginRequired: number;
  };
}

export interface MasterOrderInput {
  masterOrderId: string;
  masterAccountId: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price: number;
  mirrorMode: MirrorMode;
}

export interface ChildOrderResult {
  childAccountId: string;
  success: boolean;
  orderId?: string;
  childOrderId?: string;
  quantity: number;
  price?: number;
  status: OrderStatus;
  error?: string;
  slippagePips?: number;
}

export interface KillSwitchStatus {
  active: boolean;
  lastTriggeredAt?: Date;
  lastReason?: KillSwitchReason;
  lastTriggeredBy?: string;
  totalActivations: number;
}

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