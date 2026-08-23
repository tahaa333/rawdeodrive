import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export interface AuditLogInput {
  adminUserId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
}

export class AuditService {
  static async log(input: AuditLogInput) {
    try {
      await prisma.auditLog.create({
        data: {
          adminUserId: input.adminUserId,
          action: input.action,
          entityType: input.entityType,
          entityId: input.entityId,
          details: input.details,
          ipAddress: input.ipAddress || '127.0.0.1',
        },
      });
    } catch {
      mockStore.auditLogs.unshift({
        id: `log_${Date.now()}`,
        adminUser: input.adminUserId || 'Admin Console',
        action: input.action,
        entityType: input.entityType,
        details: typeof input.details === 'object' ? JSON.stringify(input.details) : input.details,
        ipAddress: input.ipAddress || '127.0.0.1',
        timestamp: new Date().toISOString(),
      });
    }
  }

  static async getLogs(limit: number = 50) {
    try {
      const logs = await prisma.auditLog.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { adminUser: { select: { name: true, email: true } } },
      });
      return logs;
    } catch {
      return mockStore.auditLogs.slice(0, limit);
    }
  }
}

export default AuditService;
