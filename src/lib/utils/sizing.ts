import type {
  ISizingCalculation,
  SimulationResult,
  IAccount,
  OrderSide,
} from '@/lib/types';

export interface SizingParams {
  masterQuantity: number;
  masterCapital: number;
  childCapital: number;
  capitalRatio: number;
  minLotSize: number;
  lotStep: number;
  marginBufferPercent: number;
  availableMargin: number;
  leverage: number;
  symbol: string;
  side: OrderSide;
  currentPrice: number;
  contractSize?: number;
  marginRate?: number;
}

export interface SizingResult extends ISizingCalculation {
  contractSize: number;
  marginRate: number;
  notionalValue: number;
}

/**
 * Calculate the margin required for a position
 */
export function calculateMarginRequired(
  quantity: number,
  price: number,
  leverage: number,
  contractSize: number = 100000,
  marginRate: number = 1
): number {
  const notionalValue = quantity * contractSize * price;
  return (notionalValue / leverage) * marginRate;
}

/**
 * Calculate pip value for a symbol
 */
export function getPipValue(symbol: string): number {
  const pipValues: Record<string, number> = {
    'EURUSD': 0.0001,
    'GBPUSD': 0.0001,
    'USDJPY': 0.01,
    'USDCHF': 0.0001,
    'AUDUSD': 0.0001,
    'USDCAD': 0.0001,
    'NZDUSD': 0.0001,
    'EURGBP': 0.0001,
    'EURJPY': 0.01,
    'GBPJPY': 0.01,
    'XAUUSD': 0.01,
    'XAGUSD': 0.001,
    'US30': 1,
    'US100': 1,
    'SPX500': 0.1,
    'BTCUSD': 0.01,
    'ETHUSD': 0.01,
  };

  return pipValues[symbol.toUpperCase()] || 0.0001;
}

/**
 * Calculate slippage in pips
 */
export function calculateSlippagePips(
  expectedPrice: number,
  actualPrice: number,
  symbol: string,
  side: OrderSide
): number {
  const pipValue = getPipValue(symbol);
  const diff = side === 'buy'
    ? actualPrice - expectedPrice
    : expectedPrice - actualPrice;
  return diff / pipValue;
}

/**
 * Core capital-proportional sizing calculation
 */
export function calculateChildQuantity(params: SizingParams): SizingResult {
  const {
    masterQuantity,
    masterCapital,
    childCapital,
    capitalRatio,
    minLotSize,
    lotStep,
    marginBufferPercent,
    availableMargin,
    leverage,
    symbol,
    side,
    currentPrice,
    contractSize = 100000,
    marginRate = 1,
  } = params;

  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate inputs
  if (masterCapital <= 0) {
    errors.push('Master capital must be greater than 0');
  }
  if (childCapital <= 0) {
    errors.push('Child capital must be greater than 0');
  }
  if (capitalRatio <= 0 || capitalRatio > 100) {
    errors.push('Capital ratio must be between 0 and 100');
  }
  if (masterQuantity <= 0) {
    errors.push('Master quantity must be greater than 0');
  }
  if (availableMargin < 0) {
    errors.push('Available margin cannot be negative');
  }

  // Calculate raw child quantity based on capital ratio
  const effectiveRatio = capitalRatio / 100;
  const rawChildQuantity = masterQuantity * (childCapital / masterCapital) * effectiveRatio;

  // Round down to lot step while compensating only for floating-point representation noise.
  const steppedQuantity = Math.floor(rawChildQuantity / lotStep + 1e-10) * lotStep;

  // Apply minimum lot size
  let adjustedChildQuantity = Math.max(steppedQuantity, minLotSize);

  // Calculate margin required
  const marginRequired = calculateMarginRequired(
    adjustedChildQuantity,
    currentPrice,
    leverage,
    contractSize,
    marginRate
  );

  // Apply margin buffer
  const requiredMarginWithBuffer = marginRequired * (1 + marginBufferPercent / 100);

  // Check if sufficient margin
  let isValid = true;
  if (requiredMarginWithBuffer > availableMargin) {
    isValid = false;
    errors.push(
      `Insufficient margin: required ${requiredMarginWithBuffer.toFixed(2)} ` +
      `(with ${marginBufferPercent}% buffer), available ${availableMargin.toFixed(2)}`
    );

    // Try to reduce quantity to fit margin
    const maxAffordableQuantity = Math.floor(
      (availableMargin / (1 + marginBufferPercent / 100)) /
      (contractSize * currentPrice / leverage / marginRate) / lotStep + 1e-10
    ) * lotStep;

    if (maxAffordableQuantity >= minLotSize) {
      adjustedChildQuantity = maxAffordableQuantity;
      warnings.push(
        `Quantity reduced to ${adjustedChildQuantity} to fit available margin`
      );
      isValid = true;
    } else {
      adjustedChildQuantity = 0;
    }
  }

  // Check minimum lot size after margin adjustment
  if (adjustedChildQuantity > 0 && adjustedChildQuantity < minLotSize) {
    isValid = false;
    errors.push(`Adjusted quantity ${adjustedChildQuantity} is below minimum lot size ${minLotSize}`);
    adjustedChildQuantity = 0;
  }

  const notionalValue = adjustedChildQuantity * contractSize * currentPrice;

  return {
    masterQuantity,
    masterCapital,
    childCapital,
    capitalRatio,
    rawChildQuantity,
    adjustedChildQuantity,
    minLotSize,
    lotStep,
    marginRequired: requiredMarginWithBuffer,
    availableMargin,
    marginBufferPercent,
    isValid,
    validationErrors: errors,
    warnings,
    contractSize,
    marginRate,
    notionalValue,
  };
}

/**
 * Run simulation for a master order across all child accounts
 */
export function simulateMirroring(
  masterOrder: {
    symbol: string;
    side: OrderSide;
    quantity: number;
    price: number;
  },
  masterAccount: IAccount,
  childAccounts: IAccount[],
  currentPrices: Record<string, number>
): SimulationResult {
  const currentPrice = currentPrices[masterOrder.symbol] || masterOrder.price;
  const pipValue = getPipValue(masterOrder.symbol);

  const childResults = childAccounts.map((child) => {
    if (!child.mirrorConfig?.isEnabled || child.status !== 'active') {
      return {
        accountId: child.accountId,
        accountName: child.name,
        capitalRatio: child.mirrorConfig?.capitalRatio || 0,
        calculatedQuantity: 0,
        marginRequired: 0,
        availableMargin: child.availableMargin,
        wouldExecute: false,
        rejectionReason: 'Mirroring disabled or account inactive',
        estimatedSlippagePips: 0,
      };
    }

    const sizing = calculateChildQuantity({
      masterQuantity: masterOrder.quantity,
      masterCapital: masterAccount.capital,
      childCapital: child.capital,
      capitalRatio: child.mirrorConfig.capitalRatio,
      minLotSize: child.riskSettings.minLotSize,
      lotStep: child.riskSettings.lotStep,
      marginBufferPercent: child.riskSettings.marginBufferPercent,
      availableMargin: child.availableMargin,
      leverage: child.leverage,
      symbol: masterOrder.symbol,
      side: masterOrder.side,
      currentPrice,
    });

    const wouldExecute = sizing.isValid && sizing.adjustedChildQuantity > 0;
    let rejectionReason: string | undefined;
    let estimatedSlippagePips = 0;

    if (!wouldExecute) {
      rejectionReason = sizing.validationErrors.join('; ') || 'Unknown reason';
    } else {
      // Estimate slippage (simplified - in production use historical data)
      estimatedSlippagePips = Math.random() * 2; // 0-2 pips estimated
      if (estimatedSlippagePips > child.riskSettings.maxSlippagePips) {
        rejectionReason = `Estimated slippage ${estimatedSlippagePips.toFixed(1)} pips exceeds max ${child.riskSettings.maxSlippagePips}`;
      }
    }

    return {
      accountId: child.accountId,
      accountName: child.name,
      capitalRatio: child.mirrorConfig.capitalRatio,
      calculatedQuantity: sizing.adjustedChildQuantity,
      marginRequired: sizing.marginRequired,
      availableMargin: child.availableMargin,
      wouldExecute,
      rejectionReason,
      estimatedSlippagePips,
    };
  });

  const wouldExecuteCount = childResults.filter(c => c.wouldExecute).length;
  const wouldRejectCount = childResults.filter(c => !c.wouldExecute).length;
  const totalVolume = childResults.reduce((sum, c) => sum + c.calculatedQuantity, 0);
  const totalMarginRequired = childResults.reduce((sum, c) => sum + c.marginRequired, 0);

  return {
    masterOrder: {
      symbol: masterOrder.symbol,
      side: masterOrder.side,
      quantity: masterOrder.quantity,
      price: masterOrder.price,
    },
    childAccounts: childResults,
    summary: {
      totalChildren: childAccounts.length,
      wouldExecute: wouldExecuteCount,
      wouldReject: wouldRejectCount,
      totalVolume,
      totalMarginRequired,
    },
  };
}

/**
 * Validate order against risk settings
 */
export function validateOrderRisk(
  order: {
    symbol: string;
    side: OrderSide;
    quantity: number;
    price: number;
  },
  account: IAccount,
  currentPrice: number
): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check symbol permissions
  if (account.mirrorConfig?.allowedSymbols?.length &&
      !account.mirrorConfig.allowedSymbols.includes(order.symbol.toUpperCase())) {
    errors.push(`Symbol ${order.symbol} not in allowed symbols list`);
  }
  if (account.mirrorConfig?.blockedSymbols?.includes(order.symbol.toUpperCase())) {
    errors.push(`Symbol ${order.symbol} is blocked`);
  }

  // Check max positions (would need current open positions count)
  // This is a placeholder - implement with actual position tracking

  // Check slippage
  const slippagePips = calculateSlippagePips(order.price, currentPrice, order.symbol, order.side);
  if (Math.abs(slippagePips) > account.riskSettings.maxSlippagePips) {
    errors.push(`Slippage ${Math.abs(slippagePips).toFixed(1)} pips exceeds max ${account.riskSettings.maxSlippagePips}`);
  } else if (Math.abs(slippagePips) > account.riskSettings.maxSlippagePips * 0.8) {
    warnings.push(`Slippage ${Math.abs(slippagePips).toFixed(1)} pips approaching limit`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export default {
  calculateChildQuantity,
  calculateMarginRequired,
  calculateSlippagePips,
  getPipValue,
  simulateMirroring,
  validateOrderRisk,
};