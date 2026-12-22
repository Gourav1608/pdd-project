import { OrderModel } from '@/lib/db/models';
import { AccountModel } from '@/lib/db/models';
import { TradeLogModel } from '@/lib/db/models';
import { KillSwitchEventModel } from '@/lib/db/models';
import connectDB from '@/lib/db/connect';
import type {
  IAccount,
  IOrder,
  OrderStatus,
  OrderSide,
  MirrorMode,
  KillSwitchReason,
  SimulationResult,
  RealTimeOrderUpdate,
} from '@/lib/types';
import {
  calculateChildQuantity,
  simulateMirroring,
  validateOrderRisk,
} from '@/lib/utils/sizing';

export interface MirroringConfig {
  maxConcurrency: number;
  retryAttempts: number;
  retryDelayMs: number;
  orderTimeoutMs: number;
}

export interface MasterOrderInput {
  masterOrderId: string;
  masterAccountId: string;
  symbol: string;
  side: OrderSide;
  type: 'market' | 'limit' | 'stop';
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

class MirroringService {
  private config: MirroringConfig;
  private isProcessing = false;
  private killSwitchActive = false;
  private eventCallbacks: Map<string, Function[]> = new Map();

  constructor(config: Partial<MirroringConfig> = {}) {
    this.on('order_update', (update: RealTimeOrderUpdate) => globalThis.publishOrderUpdate?.(update));
    this.config = {
      maxConcurrency: config.maxConcurrency || 10,
      retryAttempts: config.retryAttempts || 3,
      retryDelayMs: config.retryDelayMs || 1000,
      orderTimeoutMs: config.orderTimeoutMs || 30000,
    };
  }

  on(event: string, callback: Function) {
    if (!this.eventCallbacks.has(event)) {
      this.eventCallbacks.set(event, []);
    }
    this.eventCallbacks.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const callbacks = this.eventCallbacks.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) callbacks.splice(index, 1);
    }
  }

  private emit(event: string, data: unknown) {
    const callbacks = this.eventCallbacks.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }

  async initialize() {
    await connectDB();
    console.log('[MirroringService] Initialized');
  }

  async processMasterOrder(input: MasterOrderInput): Promise<{
    masterOrder: IOrder;
    childResults: ChildOrderResult[];
  }> {
    if (this.killSwitchActive) {
      throw new Error('Kill switch is active - mirroring halted');
    }

    this.isProcessing = true;

    try {
      // Fetch master account
      const masterAccountDoc = await AccountModel.findOne({ accountId: input.masterAccountId });
      if (!masterAccountDoc) {
        throw new Error(`Master account ${input.masterAccountId} not found`);
      }
      const masterAccount = masterAccountDoc.toObject() as any;
      masterAccount._id = masterAccount._id.toString();

      // Fetch active child accounts with mirroring enabled
      const childAccountsDocs = await AccountModel.find({
        type: 'child',
        status: 'active',
        'mirrorConfig.isEnabled': true,
      });
      const childAccounts = childAccountsDocs.map(doc => {
        const acc = doc.toObject() as any;
        acc._id = acc._id.toString();
        return acc;
      });

      // Create master order record
      const masterOrder = await OrderModel.create({
        masterOrderId: input.masterOrderId,
        masterAccountId: input.masterAccountId,
        symbol: input.symbol,
        side: input.side,
        type: input.type,
        masterQuantity: input.quantity,
        childQuantity: 0, // Will be updated per child
        masterPrice: input.price,
        status: 'pending' as OrderStatus,
        mirrorMode: input.mirrorMode,
        metadata: {
          capitalRatioUsed: 0,
        },
      });

      // Run simulation first
      const currentPrices = { [input.symbol]: input.price };
      const simulation = simulateMirroring(
        {
          symbol: input.symbol,
          side: input.side,
          quantity: input.quantity,
          price: input.price,
        },
        masterAccount,
        childAccounts,
        currentPrices
      );

      this.emit('simulation_complete', { masterOrderId: input.masterOrderId, simulation });

      if (input.mirrorMode === 'simulation') {
        // For simulation mode, just return the simulation results
        await OrderModel.findByIdAndUpdate(masterOrder._id, {
          status: 'filled',
          filledAt: new Date(),
        });

        const masterOrderObj = masterOrder.toObject() as any;
        masterOrderObj._id = masterOrderObj._id.toString();
        
        return {
          masterOrder: masterOrderObj,
          childResults: simulation.childAccounts.map(c => ({
            childAccountId: c.accountId,
            success: c.wouldExecute,
            quantity: c.calculatedQuantity,
            status: c.wouldExecute ? 'filled' : 'rejected' as OrderStatus,
            error: c.rejectionReason,
            slippagePips: c.estimatedSlippagePips,
          })),
        };
      }

      // Live mode - execute orders in parallel with concurrency control
      const masterOrderObj = masterOrder.toObject() as any;
      masterOrderObj._id = masterOrderObj._id.toString();
      
      const childResults = await this.dispatchToChildren(
        masterOrderObj,
        masterAccount,
        childAccounts,
        input,
        simulation
      );

      // Update master order status
      const filledCount = childResults.filter(r => r.status === 'filled').length;
      const finalStatus = filledCount > 0 ? 'filled' : 'rejected';

      await OrderModel.findByIdAndUpdate(masterOrder._id, {
        status: finalStatus,
        filledAt: new Date(),
        childQuantity: childResults.reduce((sum, r) => sum + r.quantity, 0),
      });

      this.emit('order_complete', { masterOrderId: input.masterOrderId, childResults });

      const finalMasterOrder = masterOrder.toObject() as any;
      finalMasterOrder._id = finalMasterOrder._id.toString();
      
      return {
        masterOrder: finalMasterOrder,
        childResults,
      };
    } finally {
      this.isProcessing = false;
    }
  }

  private async dispatchToChildren(
    masterOrder: IOrder,
    masterAccount: IAccount,
    childAccounts: IAccount[],
    input: MasterOrderInput,
    simulation: SimulationResult
  ): Promise<ChildOrderResult[]> {
    const results: ChildOrderResult[] = [];
    const executingChildren = simulation.childAccounts.filter(c => c.wouldExecute);

    // Process in batches with concurrency control
    for (let i = 0; i < executingChildren.length; i += this.config.maxConcurrency) {
      const batch = executingChildren.slice(i, i + this.config.maxConcurrency);

      const batchPromises = batch.map(async (childSim) => {
        const childAccount = childAccounts.find(a => a.accountId === childSim.accountId);
        if (!childAccount) {
          return {
            childAccountId: childSim.accountId,
            success: false,
            quantity: 0,
            status: 'rejected' as OrderStatus,
            error: 'Child account not found',
          };
        }

        return this.executeChildOrder(
          masterOrder,
          masterAccount,
          childAccount,
          childSim,
          input
        );
      });

      const batchResults = await Promise.allSettled(batchPromises);
      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            childAccountId: batch[index].accountId,
            success: false,
            quantity: 0,
            status: 'rejected' as OrderStatus,
            error: result.reason?.message || 'Execution failed',
          });
        }
      });
    }

    // Handle rejected/skipped children
    const skippedChildren = simulation.childAccounts.filter(c => !c.wouldExecute);
    for (const child of skippedChildren) {
      const status: OrderStatus = child.rejectionReason?.includes('margin')
        ? 'skipped_margin'
        : child.rejectionReason?.includes('slippage')
        ? 'skipped_slippage'
        : 'rejected';

      results.push({
        childAccountId: child.accountId,
        success: false,
        quantity: 0,
        status,
        error: child.rejectionReason,
      });

      // Create order record for tracking
      await OrderModel.create({
        masterOrderId: input.masterOrderId,
        masterAccountId: input.masterAccountId,
        childAccountId: child.accountId,
        symbol: input.symbol,
        side: input.side,
        type: input.type,
        masterQuantity: input.quantity,
        childQuantity: 0,
        masterPrice: input.price,
        status,
        mirrorMode: input.mirrorMode,
        rejectedReason: child.rejectionReason,
        metadata: {
          capitalRatioUsed: child.capitalRatio,
        },
      });
    }

    return results;
  }

  private async executeChildOrder(
    masterOrder: IOrder,
    masterAccount: IAccount,
    childAccount: IAccount,
    childSim: SimulationResult['childAccounts'][0],
    input: MasterOrderInput
  ): Promise<ChildOrderResult> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.config.retryAttempts; attempt++) {
      try {
        // Validate risk before execution
        const riskCheck = validateOrderRisk(
          {
            symbol: input.symbol,
            side: input.side,
            quantity: childSim.calculatedQuantity,
            price: input.price,
          },
          childAccount,
          input.price
        );

        if (!riskCheck.valid) {
          throw new Error(`Risk validation failed: ${riskCheck.errors.join(', ')}`);
        }

        // Create child order record
        const childOrder = await OrderModel.create({
          masterOrderId: input.masterOrderId,
          masterAccountId: input.masterAccountId,
          childAccountId: childAccount.accountId,
          symbol: input.symbol,
          side: input.side,
          type: input.type,
          masterQuantity: input.quantity,
          childQuantity: childSim.calculatedQuantity,
          masterPrice: input.price,
          status: 'pending' as OrderStatus,
          mirrorMode: input.mirrorMode,
          metadata: {
            capitalRatioUsed: childSim.capitalRatio,
            marginBefore: childAccount.availableMargin,
          },
        });

        // Execute order via broker API (placeholder - implement actual broker integration)
        const executionResult = await this.sendToBroker(childAccount, {
          symbol: input.symbol,
          side: input.side,
          type: input.type,
          quantity: childSim.calculatedQuantity,
          price: input.price,
        });

        // Calculate actual slippage
        const slippagePips = executionResult.price
          ? Math.abs(
              (executionResult.price - input.price) /
              (input.symbol.includes('JPY') ? 0.01 : 0.0001)
            )
          : 0;

        // Update order with result
        await OrderModel.findByIdAndUpdate(childOrder._id, {
          childOrderId: executionResult.orderId,
          childPrice: executionResult.price,
          slippagePips,
          status: 'filled' as OrderStatus,
          filledAt: new Date(),
          'metadata.marginAfter': childAccount.availableMargin - childSim.marginRequired,
          'metadata.brokerResponse': executionResult,
        });

        // Create trade log entry
        await TradeLogModel.create({
          orderId: childOrder._id.toString(),
          accountId: childAccount.accountId,
          accountType: 'child',
          symbol: input.symbol,
          side: input.side,
          quantity: childSim.calculatedQuantity,
          price: executionResult.price || input.price,
          commission: executionResult.commission || 0,
          swap: 0,
          pnl: 0, // Will be updated on close
          executedAt: new Date(),
        });

        // Emit real-time update
        const update: RealTimeOrderUpdate = {
          orderId: childOrder._id.toString(),
          masterOrderId: input.masterOrderId,
          childAccountId: childAccount.accountId,
          symbol: input.symbol,
          side: input.side,
          quantity: childSim.calculatedQuantity,
          price: executionResult.price || input.price,
          status: 'filled',
          timestamp: new Date(),
          slippagePips,
        };
        this.emit('order_update', update);

        return {
          childAccountId: childAccount.accountId,
          success: true,
          orderId: childOrder._id.toString(),
          childOrderId: executionResult.orderId,
          quantity: childSim.calculatedQuantity,
          price: executionResult.price,
          status: 'filled',
          slippagePips,
        };
      } catch (error) {
        lastError = error as Error;
        console.error(
          `[MirroringService] Attempt ${attempt} failed for ${childAccount.accountId}:`,
          error
        );

        if (attempt < this.config.retryAttempts) {
          await new Promise(r => setTimeout(r, this.config.retryDelayMs * attempt));
        }
      }
    }

    // All retries failed
    const errorMsg = lastError?.message || 'Unknown error';

    // Create failed order record
    await OrderModel.create({
      masterOrderId: input.masterOrderId,
      masterAccountId: input.masterAccountId,
      childAccountId: childAccount.accountId,
      symbol: input.symbol,
      side: input.side,
      type: input.type,
      masterQuantity: input.quantity,
      childQuantity: childSim.calculatedQuantity,
      masterPrice: input.price,
      status: 'rejected' as OrderStatus,
      mirrorMode: input.mirrorMode,
      rejectedReason: errorMsg,
      metadata: {
        capitalRatioUsed: childSim.capitalRatio,
      },
    });

    this.emit('order_update', {
      orderId: '',
      masterOrderId: input.masterOrderId,
      childAccountId: childAccount.accountId,
      symbol: input.symbol,
      side: input.side,
      quantity: childSim.calculatedQuantity,
      price: input.price,
      status: 'rejected',
      timestamp: new Date(),
    });

    return {
      childAccountId: childAccount.accountId,
      success: false,
      quantity: childSim.calculatedQuantity,
      status: 'rejected',
      error: errorMsg,
    };
  }

  private async sendToBroker(
    account: IAccount,
    order: {
      symbol: string;
      side: OrderSide;
      type: 'market' | 'limit' | 'stop';
      quantity: number;
      price: number;
    }
  ): Promise<{ orderId: string; price?: number; commission?: number }> {
    // Placeholder for actual broker API integration
    // In production, implement MT5/MT4 bridge, FIX API, REST API, etc.

    console.log(`[Broker] Sending order to ${account.broker} account ${account.brokerAccountId}:`, order);

    // Simulate broker response
    await new Promise(r => setTimeout(r, 100 + Math.random() * 200));

    // Simulate 95% fill rate
    if (Math.random() < 0.05) {
      throw new Error('Broker rejected order: requote/off quotes');
    }

    const slippage = (Math.random() - 0.5) * 0.0002; // ±1 pip slippage
    const filledPrice = order.side === 'buy'
      ? order.price + slippage
      : order.price - slippage;

    return {
      orderId: `CHILD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      price: parseFloat(filledPrice.toFixed(5)),
      commission: order.quantity * 7, // $7 per lot round trip
    };
  }

  async triggerKillSwitch(
    triggeredBy: string,
    reason: KillSwitchReason,
    description: string,
    masterAccountId: string
  ): Promise<void> {
    this.killSwitchActive = true;

    // Cancel all pending orders
    const pendingOrders = await OrderModel.find({ status: 'pending' });
    let cancelledCount = 0;

    for (const order of pendingOrders) {
      await OrderModel.findByIdAndUpdate(order._id, {
        status: 'cancelled',
        rejectedReason: `Kill switch activated: ${description}`,
      });
      cancelledCount++;
    }

    // Get affected accounts
    const affectedAccounts = [...new Set(
      pendingOrders.map(o => o.childAccountId).filter((id): id is string => Boolean(id))
    )];

    // Log kill switch event
    await KillSwitchEventModel.create({
      triggeredAt: new Date(),
      triggeredBy,
      reason,
      description,
      affectedAccounts,
      activeOrdersCancelled: cancelledCount,
      metadata: {
        masterAccountId,
        systemState: {
          killSwitchActive: this.killSwitchActive,
          pendingOrdersCount: pendingOrders.length,
        },
      },
    });

    this.emit('kill_switch', {
      triggeredBy,
      reason,
      description,
      cancelledCount,
      affectedAccounts,
    });

    console.warn(`[MirroringService] KILL SWITCH ACTIVATED: ${description}`);
  }

  async resetKillSwitch(resetBy: string): Promise<void> {
    this.killSwitchActive = false;
    this.emit('kill_switch_reset', { resetBy });
    console.log(`[MirroringService] Kill switch reset by ${resetBy}`);
  }

  isKillSwitchActive(): boolean {
    return this.killSwitchActive;
  }

  isProcessingOrders(): boolean {
    return this.isProcessing;
  }

  getConfig(): MirroringConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<MirroringConfig>) {
    this.config = { ...this.config, ...config };
  }
}

export const mirroringService = new MirroringService();
export default mirroringService;