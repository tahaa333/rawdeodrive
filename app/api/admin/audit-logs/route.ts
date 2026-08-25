import { NextRequest, NextResponse } from 'next/server';
import AuditService from '@/lib/services/AuditService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const logs = await AuditService.getLogs(limit);

    return NextResponse.json({
      success: true,
      logs: logs.map((log: any) => ({
        id: log.id,
        adminUser: log.adminUser ? `${log.adminUser.name} (${log.adminUser.email})` : (log.details?.operator || 'RAWdeoDRIVE Admin'),
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId || 'N/A',
        details: typeof log.details === 'object' && log.details !== null
          ? (log.details.message || JSON.stringify(log.details))
          : String(log.details || ''),
        ipAddress: log.ipAddress || '127.0.0.1',
        timestamp: log.createdAt,
      })),
    });
  } catch (error: any) {
    console.error('[Admin Audit Logs API Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch audit logs' }, { status: 500 });
  }
}
