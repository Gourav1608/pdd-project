import { mirroringService } from './mirroring';
import { accountService } from './accounts';
import { killSwitchService } from './killSwitch';

export { mirroringService, default as MirroringService } from './mirroring';
export { accountService, default as AccountService } from './accounts';
export { killSwitchService, default as KillSwitchService } from './killSwitch';

export async function initializeServices() {
  await Promise.all([
    mirroringService.initialize(),
    accountService.initialize(),
    killSwitchService.initialize(),
  ]);
  console.log('[Services] All services initialized');
}