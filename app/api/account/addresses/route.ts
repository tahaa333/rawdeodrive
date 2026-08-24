import { NextRequest, NextResponse } from 'next/server';
import AuthService from '@/lib/services/AuthService';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

// GET all addresses for the logged-in customer
export async function GET(req: NextRequest) {
  try {
    const session = await AuthService.getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const addresses = await prisma.address.findMany({
      where: { userId: session.userId },
      orderBy: [{ isDefaultShipping: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, addresses });
  } catch (error: any) {
    console.error('Fetch addresses error:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch addresses' }, { status: 500 });
  }
}

// POST create a new address
export async function POST(req: NextRequest) {
  try {
    const session = await AuthService.getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { fullName, phone, addressLine1, addressLine2, city, state, zipCode, country, isDefault } = body;

    if (!fullName || !phone || !addressLine1 || !city || !state || !zipCode) {
      return NextResponse.json({ error: 'Please provide all mandatory address fields.' }, { status: 400 });
    }

    const count = await prisma.address.count({ where: { userId: session.userId } });
    const shouldBeDefault = isDefault || count === 0;

    // If making this new address default, unset existing defaults
    if (shouldBeDefault) {
      await prisma.address.updateMany({
        where: { userId: session.userId },
        data: { isDefaultShipping: false },
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        userId: session.userId,
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2 ? addressLine2.trim() : null,
        city: city.trim(),
        state: state.trim(),
        zipCode: zipCode.trim(),
        country: country || 'US',
        isDefaultShipping: shouldBeDefault,
      },
    });

    return NextResponse.json({ success: true, address: newAddress });
  } catch (error: any) {
    console.error('Create address error:', error);
    return NextResponse.json({ error: error.message || 'Failed to save address' }, { status: 500 });
  }
}

// PUT update an address or set as default
export async function PUT(req: NextRequest) {
  try {
    const session = await AuthService.getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, isDefault, ...fields } = body;

    if (!id) {
      return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
    }

    // Verify ownership
    const existing = await prisma.address.findFirst({
      where: { id, userId: session.userId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    if (isDefault) {
      // Unset other defaults
      await prisma.address.updateMany({
        where: { userId: session.userId },
        data: { isDefaultShipping: false },
      });
    }

    const updateData: any = {};
    if (isDefault !== undefined) updateData.isDefaultShipping = isDefault;
    if (fields.fullName) updateData.fullName = fields.fullName.trim();
    if (fields.phone) updateData.phone = fields.phone.trim();
    if (fields.addressLine1) updateData.addressLine1 = fields.addressLine1.trim();
    if (fields.addressLine2 !== undefined) updateData.addressLine2 = fields.addressLine2 ? fields.addressLine2.trim() : null;
    if (fields.city) updateData.city = fields.city.trim();
    if (fields.state) updateData.state = fields.state.trim();
    if (fields.zipCode) updateData.zipCode = fields.zipCode.trim();
    if (fields.country) updateData.country = fields.country.trim();

    const updated = await prisma.address.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, address: updated });
  } catch (error: any) {
    console.error('Update address error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update address' }, { status: 500 });
  }
}

// DELETE an address
export async function DELETE(req: NextRequest) {
  try {
    const session = await AuthService.getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
    }

    const existing = await prisma.address.findFirst({
      where: { id, userId: session.userId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    await prisma.address.delete({
      where: { id },
    });

    // If deleted address was default, make the most recent remaining address default
    if (existing.isDefaultShipping) {
      const remaining = await prisma.address.findFirst({
        where: { userId: session.userId },
        orderBy: { createdAt: 'desc' },
      });
      if (remaining) {
        await prisma.address.update({
          where: { id: remaining.id },
          data: { isDefaultShipping: true },
        });
      }
    }

    return NextResponse.json({ success: true, message: 'Address deleted successfully' });
  } catch (error: any) {
    console.error('Delete address error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete address' }, { status: 500 });
  }
}
