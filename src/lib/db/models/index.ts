export { AccountModel, default as Account } from './Account';
export { OrderModel, default as Order } from './Order';
export { KillSwitchEventModel, default as KillSwitchEvent } from './KillSwitchEvent';
export { TradeLogModel, default as TradeLog } from './TradeLog';

import connectDB, { disconnectDB, getConnectionStatus } from '../connect';

export async function initDatabase() {
  await connectDB();
  console.log('[Database] All models initialized');
}

export { connectDB, disconnectDB, getConnectionStatus };