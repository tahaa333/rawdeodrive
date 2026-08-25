import prisma from '@/lib/db/prisma';

export interface AuditLogInput {
  adminUserId?: string;
  adminEmail?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
}

export class AuditService {
  static async log(input: AuditLogInput) {
    try {
      let validAdminId: string | null = null;

      if (input.adminUserId) {
        try {
          const user = await prisma.adminUser.findUnique({
            where: { id: input.adminUserId },
            select: { id: true },
          });
          if (user) {
            validAdminId = user.id;
          }
        } catch {
          validAdminId = null;
        }
      }

      const detailsPayload = typeof input.details === 'object' && input.details !== null
        ? { ...input.details, operator: input.adminEmail || 'Super Admin' }
        : { message: String(input.details || ''), operator: input.adminEmail || 'Super Admin' };

      await prisma.auditLog.create({
        data: {
          adminUserId: validAdminId,
          action: input.action.toUpperCase(),
          entityType: input.entityType.toUpperCase(),
          entityId: input.entityId || null,
          details: detailsPayload,
          ipAddress: input.ipAddress || '127.0.0.1',
        },
      });
    } catch (err: any) {
      console.error('[AuditService Error] Failed to persist audit log:', err.message);
    }
  }

  static async getLogs(limit: number = 100) {
    try {
      const logs = await prisma.auditLog.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          adminUser: {
            select: { name: true, email: true, role: true },
          },
        },
      });
      return logs;
    } catch (err: any) {
      console.error('[AuditService Error] Failed to query audit logs:', err.message);
      return [];
    }
  }
}

export default AuditService;
