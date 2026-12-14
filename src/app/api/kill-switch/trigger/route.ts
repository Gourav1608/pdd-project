import { NextRequest, NextResponse } from 'next/server';
import { killSwitchService } from '@/lib/services/killSwitch';
import { killSwitchTriggerSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import type { ApiResponse } from '@/lib/types';

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<any>>> {
  try {
    const body = await request.json();
    const validation = killSwitchTriggerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: formatZodError(validation.error) },
      }, { status: 400 });
    }

    const { triggeredBy, reason, description, masterAccountId } = validation.data;
    const result = await killSwitchService.trigger(triggeredBy, reason, description, masterAccountId);

    const status = result.success ? 200 : 400;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error('[API] POST /api/kill-switch/trigger error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error instanceof Error ? error.message : 'Failed to trigger kill switch' },
    }, { status: 500 });
  }
}