import { NextRequest, NextResponse } from 'next/server';
import { killSwitchService } from '@/lib/services/killSwitch';
import { killSwitchTriggerSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import type { ApiResponse, KillSwitchStatus } from '@/lib/types';

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<KillSwitchStatus>>> {
  try {
    const status = killSwitchService.getStatus();
    return NextResponse.json({ success: true, data: status });
  } catch (error) {
    console.error('[API] GET /api/kill-switch error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get kill switch status' },
    }, { status: 500 });
  }
}