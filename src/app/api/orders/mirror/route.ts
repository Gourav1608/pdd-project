import { NextRequest, NextResponse } from 'next/server';
import { mirroringService } from '@/lib/services/mirroring';
import { orderSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import type { ApiResponse, MasterOrderInput } from '@/lib/types';

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<{ masterOrder: any; childResults: any[] }>>> {
  try {
    const body = await request.json();
    const validation = orderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: formatZodError(validation.error) },
      }, { status: 400 });
    }

    const result = await mirroringService.processMasterOrder(validation.data);
    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    console.error('[API] POST /api/orders/mirror error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error instanceof Error ? error.message : 'Failed to mirror order' },
    }, { status: 500 });
  }
}