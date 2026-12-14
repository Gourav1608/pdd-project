import mongoose, { Document, Schema, Model } from 'mongoose';
import type { IKillSwitchEvent, KillSwitchReason } from '@/lib/types';

export interface IKillSwitchEventDocument extends Omit<IKillSwitchEvent, '_id'>, Document {}

const KillSwitchMetadataSchema = new Schema({
  masterAccountId: { type: String, required: true, index: true },
  systemState: { type: Schema.Types.Mixed, default: {} },
}, { _id: false });

const KillSwitchEventSchema = new Schema<IKillSwitchEventDocument>({
  triggeredAt: {
    type: Date,
    required: true,
    default: Date.now,
    index: true,
  },
  triggeredBy: {
    type: String,
    required: true,
    trim: true,
  },
  reason: {
    type: String,
    enum: ['manual', 'slippage_breach', 'margin_breach', 'system_error', 'max_drawdown'],
    required: true,
    index: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  affectedAccounts: [{
    type: String,
    trim: true,
  }],
  activeOrdersCancelled: {
    type: Number,
    default: 0,
    min: 0,
  },
  metadata: {
    type: KillSwitchMetadataSchema,
    required: true,
    default: () => ({}),
  },
}, {
  timestamps: true,
  collection: 'kill_switch_events',
});

KillSwitchEventSchema.index({ triggeredAt: -1 });
KillSwitchEventSchema.index({ reason: 1, triggeredAt: -1 });

KillSwitchEventSchema.statics.getRecentEvents = function (limit = 50) {
  return this.find().sort({ triggeredAt: -1 }).limit(limit);
};

KillSwitchEventSchema.statics.getEventsByReason = function (reason: KillSwitchReason) {
  return this.find({ reason }).sort({ triggeredAt: -1 });
};

// Convert _id to string in JSON output
KillSwitchEventSchema.set('toJSON', {
  transform: (doc: any, ret: any) => {
    if (ret._id && typeof ret._id === 'object' && 'toString' in ret._id) {
      ret._id = ret._id.toString();
    }
    return ret;
  },
});

export const KillSwitchEventModel: Model<IKillSwitchEventDocument> =
  mongoose.models.KillSwitchEvent || mongoose.model<IKillSwitchEventDocument>('KillSwitchEvent', KillSwitchEventSchema);

export default KillSwitchEventModel;