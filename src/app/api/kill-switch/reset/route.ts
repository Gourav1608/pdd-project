import { NextRequest, NextResponse } from 'next/server';
import { killSwitchService } from '@/lib/services/killSwitch';
import { z } from 'zod';
import type { ApiResponse } from '@/lib/types';

const resetSchema = z.object({
  resetBy: z.string().min(1).max(100),
});

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<boolean>>> {
  try {
    const body = await request.json();
    const validation = resetSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: validation.error.errors.map(e => e.message).join(', ') },
      }, { status: 400 });
    }

    const result = await killSwitchService.reset(validation.data.resetBy);
    const status = result.success ? 200 : 400;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error('[API] POST /api/kill-switch/reset error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error instanceof Error ? error.message : 'Failed to reset kill switch' },
    }, { status: 500 });
  }
}