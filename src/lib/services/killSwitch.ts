import { KillSwitchEventModel } from '@/lib/db/models';
import { OrderModel } from '@/lib/db/models';
import { AccountModel } from '@/lib/db/models';
import connectDB from '@/lib/db/connect';
import type { IKillSwitchEvent, KillSwitchReason, ApiResponse } from '@/lib/types';

export interface KillSwitchConfig {
  autoTriggerOnSlippageBreach: boolean;
  autoTriggerOnMarginBreach: boolean;
  autoTriggerOnMaxDrawdown: boolean;
  maxDrawdownPercent: number;
  webhookUrl?: string;
}

export interface KillSwitchStatus {
  active: boolean;
  lastTriggeredAt?: Date;
  lastReason?: KillSwitchReason;
  lastTriggeredBy?: string;
  totalActivations: number;
}

class KillSwitchService {
  private config: KillSwitchConfig;
  private status: KillSwitchStatus = {
    active: false,
    totalActivations: 0,
  };
  private eventCallbacks: Map<string, Function[]> = new Map();

  constructor(config: Partial<KillSwitchConfig> = {}) {
    this.config = {
      autoTriggerOnSlippageBreach: config.autoTriggerOnSlippageBreach ?? true,
      autoTriggerOnMarginBreach: config.autoTriggerOnMarginBreach ?? true,
      autoTriggerOnMaxDrawdown: config.autoTriggerOnMaxDrawdown ?? true,
      maxDrawdownPercent: config.maxDrawdownPercent ?? 20,
      webhookUrl: config.webhookUrl,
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

    // Load last kill switch event to restore status
    const lastEvent = await KillSwitchEventModel.findOne().sort({ triggeredAt: -1 }).lean();
    if (lastEvent) {
      this.status = {
        active: false, // Kill switch is always reset on startup
        lastTriggeredAt: lastEvent.triggeredAt,
        lastReason: lastEvent.reason,
        lastTriggeredBy: lastEvent.triggeredBy,
        totalActivations: await KillSwitchEventModel.countDocuments(),
      };
    }

    console.log('[KillSwitchService] Initialized');
  }

  getStatus(): KillSwitchStatus {
    return { ...this.status };
  }

  isActive(): boolean {
    return this.status.active;
  }

  getConfig(): KillSwitchConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<KillSwitchConfig>) {
    this.config = { ...this.config, ...config };
  }

  async trigger(
    triggeredBy: string,
    reason: KillSwitchReason,
    description: string,
    masterAccountId: string
  ): Promise<ApiResponse<IKillSwitchEvent>> {
    if (this.status.active) {
      return {
        success: false,
        error: { code: 'ALREADY_ACTIVE', message: 'Kill switch is already active' },
      };
    }

    this.status.active = true;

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

    // Disable mirroring on all child accounts
    await AccountModel.updateMany(
      { type: 'child', 'mirrorConfig.isEnabled': true },
      { $set: { 'mirrorConfig.isEnabled': false } }
    );

    // Get affected accounts
    const affectedAccounts = [...new Set(
      pendingOrders.map(o => o.childAccountId).filter((id): id is string => Boolean(id))
    )];

    // Create kill switch event
    const event = await KillSwitchEventModel.create({
      triggeredAt: new Date(),
      triggeredBy,
      reason,
      description,
      affectedAccounts,
      activeOrdersCancelled: cancelledCount,
      metadata: {
        masterAccountId,
        systemState: {
          killSwitchActive: true,
          pendingOrdersCount: pendingOrders.length,
          cancelledOrdersCount: cancelledCount,
        },
      },
    });

    // Update status
    this.status = {
      active: true,
      lastTriggeredAt: event.triggeredAt,
      lastReason: event.reason,
      lastTriggeredBy: event.triggeredBy,
      totalActivations: this.status.totalActivations + 1,
    };

    // Send webhook if configured
    if (this.config.webhookUrl) {
      const eventData = event.toObject ? event.toObject() : event;
      (eventData as any)._id = eventData._id.toString();
      this.sendWebhook(eventData as unknown as IKillSwitchEvent).catch(err => {
        console.error('[KillSwitchService] Webhook failed:', err);
      });
    }

    this.emit('triggered', event);

    console.warn(`[KillSwitchService] KILL SWITCH TRIGGERED by ${triggeredBy}: ${description}`);

    const returnEvent = event.toObject ? event.toObject() : event;
    (returnEvent as any)._id = returnEvent._id.toString();
    return { success: true, data: returnEvent as unknown as IKillSwitchEvent };
  }

  async reset(resetBy: string): Promise<ApiResponse<boolean>> {
    if (!this.status.active) {
      return {
        success: false,
        error: { code: 'NOT_ACTIVE', message: 'Kill switch is not active' },
      };
    }

    this.status.active = false;
    this.status.lastTriggeredBy = resetBy;

    // Re-enable mirroring on child accounts (optional - could require manual re-enable)
    // await AccountModel.updateMany(
    //   { type: 'child' },
    //   { $set: { 'mirrorConfig.isEnabled': true } }
    // );

    this.emit('reset', { resetBy, timestamp: new Date() });

    console.log(`[KillSwitchService] Kill switch reset by ${resetBy}`);

    return { success: true, data: true };
  }

  async checkSlippageBreach(
    accountId: string,
    slippagePips: number,
    maxSlippagePips: number
  ): Promise<boolean> {
    if (!this.config.autoTriggerOnSlippageBreach) return false;
    if (slippagePips <= maxSlippagePips) return false;

    await this.trigger(
      'system',
      'slippage_breach',
      `Slippage breach on account ${accountId}: ${slippagePips} pips > ${maxSlippagePips} pips max`,
      accountId
    );
    return true;
  }

  async checkMarginBreach(
    accountId: string,
    usedMargin: number,
    availableMargin: number,
    marginBufferPercent: number
  ): Promise<boolean> {
    if (!this.config.autoTriggerOnMarginBreach) return false;

    const totalMargin = usedMargin + availableMargin;
    const marginUsagePercent = totalMargin > 0 ? (usedMargin / totalMargin) * 100 : 0;
    const threshold = 100 - marginBufferPercent;

    if (marginUsagePercent < threshold) return false;

    await this.trigger(
      'system',
      'margin_breach',
      `Margin breach on account ${accountId}: ${marginUsagePercent.toFixed(1)}% used > ${threshold}% threshold`,
      accountId
    );
    return true;
  }

  async checkMaxDrawdown(
    accountId: string,
    currentDrawdown: number
  ): Promise<boolean> {
    if (!this.config.autoTriggerOnMaxDrawdown) return false;
    if (currentDrawdown < this.config.maxDrawdownPercent) return false;

    await this.trigger(
      'system',
      'max_drawdown',
      `Max drawdown exceeded on account ${accountId}: ${currentDrawdown.toFixed(1)}% > ${this.config.maxDrawdownPercent}%`,
      accountId
    );
    return true;
  }

  private async sendWebhook(event: IKillSwitchEvent): Promise<void> {
    if (!this.config.webhookUrl) return;

    const payload = {
      event: 'kill_switch_triggered',
      timestamp: event.triggeredAt.toISOString(),
      triggeredBy: event.triggeredBy,
      reason: event.reason,
      description: event.description,
      affectedAccounts: event.affectedAccounts,
      cancelledOrders: event.activeOrdersCancelled,
    };

    const response = await fetch(this.config.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.status} ${response.statusText}`);
    }
  }

  async getHistory(limit = 50): Promise<ApiResponse<IKillSwitchEvent[]>> {
    try {
      const events = await KillSwitchEventModel.find()
        .sort({ triggeredAt: -1 })
        .limit(limit)
        .lean();

      const convertedEvents = events.map(e => {
        const ev = e as any;
        ev._id = ev._id.toString();
        return ev as unknown as IKillSwitchEvent;
      });

      return { success: true, data: convertedEvents };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch history' },
        data: [],
      };
    }
  }

  async getStats(): Promise<ApiResponse<{
    totalActivations: number;
    byReason: Record<KillSwitchReason, number>;
    lastActivation?: Date;
    averageTimeBetweenActivations?: number;
  }>> {
    try {
      const totalActivations = await KillSwitchEventModel.countDocuments();
      const events = await KillSwitchEventModel.find().sort({ triggeredAt: 1 }).lean();

      const byReason: Record<KillSwitchReason, number> = {
        manual: 0,
        slippage_breach: 0,
        margin_breach: 0,
        system_error: 0,
        max_drawdown: 0,
      };

      events.forEach(e => {
        byReason[e.reason]++;
      });

      let averageTimeBetweenActivations: number | undefined;
      if (events.length > 1) {
        const intervals = [];
        for (let i = 1; i < events.length; i++) {
          intervals.push(events[i].triggeredAt.getTime() - events[i - 1].triggeredAt.getTime());
        }
        averageTimeBetweenActivations = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      }

      return {
        success: true,
        data: {
          totalActivations,
          byReason,
          lastActivation: events.length > 0 ? events[events.length - 1].triggeredAt : undefined,
          averageTimeBetweenActivations,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: { code: 'FETCH_FAILED', message: error instanceof Error ? error.message : 'Failed to fetch stats' },
        data: null as any,
      };
    }
  }
}

export const killSwitchService = new KillSwitchService();
export default killSwitchService;