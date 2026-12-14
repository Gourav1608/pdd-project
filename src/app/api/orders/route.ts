import { NextRequest, NextResponse } from 'next/server';
import { mirroringService } from '@/lib/services/mirroring';
import { orderSchema, orderSimulationSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import type { ApiResponse, PaginatedResponse, IOrder, MasterOrderInput, SimulationResult } from '@/lib/types';
import { OrderModel } from '@/lib/db/models';
import connectDB from '@/lib/db/connect';

export async function GET(request: NextRequest): Promise<NextResponse<PaginatedResponse<IOrder>>> {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const masterAccountId = searchParams.get('masterAccountId') || undefined;
    const childAccountId = searchParams.get('childAccountId') || undefined;
    const status = searchParams.get('status') || undefined;
    const mirrorMode = searchParams.get('mirrorMode') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const query: Record<string, unknown> = {};
    if (masterAccountId) query.masterAccountId = masterAccountId;
    if (childAccountId) query.childAccountId = childAccountId;
    if (status) query.status = status;
    if (mirrorMode) query.mirrorMode = mirrorMode;

    const [orders, total] = await Promise.all([
      OrderModel.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      OrderModel.countDocuments(query),
    ]);

    // Convert ObjectId _id to string for IOrder type
    const formattedOrders = orders.map(order => ({
      ...order,
      _id: order._id.toString(),
    })) as IOrder[];

    return NextResponse.json({
      success: true,
      data: formattedOrders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[API] GET /api/orders error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch orders' },
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<{ masterOrder: IOrder; childResults: any[] }>>> {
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
    console.error('[API] POST /api/orders error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error instanceof Error ? error.message : 'Failed to process order' },
    }, { status: 500 });
  }
}