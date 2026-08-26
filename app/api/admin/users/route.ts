import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';

export const dynamic = 'force-dynamic';

// GET all customer / client accounts for Admin
export async function GET(req: NextRequest) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
        phoneVerified: true,
        emailVerifiedAt: true,
        phoneVerifiedAt: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
            addresses: true,
            couponUsages: true,
          },
        },
        orders: {
          select: {
            totalAmount: true,
            orderStatus: true,
            paymentStatus: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mappedUsers = users.map((u) => {
      const totalSpent = u.orders
        .filter((o) => o.paymentStatus === 'PAID')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        role: u.role,
        emailVerified: u.emailVerified,
        phoneVerified: u.phoneVerified,
        emailVerifiedAt: u.emailVerifiedAt,
        phoneVerifiedAt: u.phoneVerifiedAt,
        isActive: u.isActive,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        ordersCount: u._count.orders,
        addressesCount: u._count.addresses,
        couponUsagesCount: u._count.couponUsages,
        totalSpent,
      };
    });

    return NextResponse.json({
      success: true,
      users: mappedUsers,
      totalCount: mappedUsers.length,
    });
  } catch (error: any) {
    console.error('[Admin Users GET Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve client accounts.' },
      { status: 500 }
    );
  }
}

// PUT update customer account (Name, Email, Phone, Status - NOT password)
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, email, phone, emailVerified, phoneVerified, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'User ID is required.' }, { status: 400 });
    }

    if (!name?.trim() || !email?.trim()) {
      return NextResponse.json({ error: 'Name and email are required fields.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone?.trim() ? phone.trim() : null;

    // Check if email already in use by another user
    const existingEmail = await prisma.user.findFirst({
      where: {
        email: cleanEmail,
        NOT: { id },
      },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: `The email address "${cleanEmail}" is already registered to another account.` },
        { status: 400 }
      );
    }

    // Check if phone already in use by another user (if provided)
    if (cleanPhone) {
      const existingPhone = await prisma.user.findFirst({
        where: {
          phone: cleanPhone,
          NOT: { id },
        },
      });
      if (existingPhone) {
        return NextResponse.json(
          { error: `The phone number "${cleanPhone}" is already assigned to another account.` },
          { status: 400 }
        );
      }
    }

    // Fetch existing user for audit diff
    const beforeUser = await prisma.user.findUnique({ where: { id } });
    if (!beforeUser) {
      return NextResponse.json({ error: 'Client account not found.' }, { status: 404 });
    }

    const updateData: any = {
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
    };

    if (emailVerified !== undefined) {
      updateData.emailVerified = Boolean(emailVerified);
      if (emailVerified && !beforeUser.emailVerified) {
        updateData.emailVerifiedAt = new Date();
      }
    }

    if (phoneVerified !== undefined) {
      updateData.phoneVerified = Boolean(phoneVerified);
      if (phoneVerified && !beforeUser.phoneVerified) {
        updateData.phoneVerifiedAt = new Date();
      }
    }

    if (isActive !== undefined) {
      updateData.isActive = Boolean(isActive);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
        phoneVerified: true,
        isActive: true,
        updatedAt: true,
      },
    });

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'USER_UPDATED',
      entityType: 'USER',
      entityId: id,
      details: {
        previous: { name: beforeUser.name, email: beforeUser.email, phone: beforeUser.phone },
        updated: { name: updatedUser.name, email: updatedUser.email, phone: updatedUser.phone },
      },
    });

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: `Client account "${updatedUser.name}" successfully updated in MySQL database.`,
    });
  } catch (error: any) {
    console.error('[Admin Users PUT Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update client account.' },
      { status: 500 }
    );
  }
}

// DELETE customer account
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'User ID is required.' }, { status: 400 });
    }

    const userToDelete = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, phone: true },
    });

    if (!userToDelete) {
      return NextResponse.json({ error: 'Client account not found.' }, { status: 404 });
    }

    // Delete user from database
    await prisma.user.delete({
      where: { id },
    });

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'USER_DELETED',
      entityType: 'USER',
      entityId: id,
      details: {
        deletedUser: userToDelete,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Client account "${userToDelete.name}" (${userToDelete.email}) permanently removed from database.`,
    });
  } catch (error: any) {
    console.error('[Admin Users DELETE Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete client account.' },
      { status: 500 }
    );
  }
}
