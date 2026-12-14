import mongoose, { Document, Schema, Model } from 'mongoose';
import type { ITradeLog, OrderSide, AccountType } from '@/lib/types';

export interface ITradeLogDocument extends Omit<ITradeLog, '_id'>, Document {}

const TradeLogSchema = new Schema<ITradeLogDocument>({
  orderId: {
    type: String,
    required: true,
    index: true,
  },
  accountId: {
    type: String,
    required: true,
    index: true,
  },
  accountType: {
    type: String,
    enum: ['master', 'child'],
    required: true,
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  },
  side: {
    type: String,
    enum: ['buy', 'sell'],
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  commission: {
    type: Number,
    default: 0,
    min: 0,
  },
  swap: {
    type: Number,
    default: 0,
  },
  pnl: {
    type: Number,
    default: 0,
  },
  executedAt: {
    type: Date,
    required: true,
    index: true,
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {},
  },
}, {
  timestamps: true,
  collection: 'trade_logs',
});

TradeLogSchema.index({ accountId: 1, executedAt: -1 });
TradeLogSchema.index({ symbol: 1, executedAt: -1 });
TradeLogSchema.index({ accountType: 1, executedAt: -1 });

TradeLogSchema.statics.getAccountTrades = function (accountId: string, limit = 100) {
  return this.find({ accountId }).sort({ executedAt: -1 }).limit(limit);
};

TradeLogSchema.statics.getTradesByDateRange = function (startDate: Date, endDate: Date) {
  return this.find({
    executedAt: { $gte: startDate, $lte: endDate },
  }).sort({ executedAt: -1 });
};

TradeLogSchema.statics.getPnLSummary = function (accountId: string, startDate: Date, endDate: Date) {
  return this.aggregate([
    {
      $match: {
        accountId,
        executedAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: null,
        totalPnl: { $sum: '$pnl' },
        totalCommission: { $sum: '$commission' },
        totalSwap: { $sum: '$swap' },
        totalVolume: { $sum: { $multiply: ['$quantity', '$price'] } },
        tradeCount: { $sum: 1 },
        winningTrades: {
          $sum: { $cond: [{ $gt: ['$pnl', 0] }, 1, 0] },
        },
        losingTrades: {
          $sum: { $cond: [{ $lt: ['$pnl', 0] }, 1, 0] },
        },
      },
    },
  ]);
};

// Convert _id to string in JSON output
TradeLogSchema.set('toJSON', {
  transform: (doc: any, ret: any) => {
    if (ret._id && typeof ret._id === 'object' && 'toString' in ret._id) {
      ret._id = ret._id.toString();
    }
    return ret;
  },
});

export const TradeLogModel: Model<ITradeLogDocument> =
  mongoose.models.TradeLog || mongoose.model<ITradeLogDocument>('TradeLog', TradeLogSchema);

export default TradeLogModel;