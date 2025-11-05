import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session || session.user.role !== 'donor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const donation = await prisma.donation.findUnique({
      where: { id }
    });

    if (!donation || donation.donorId !== session.user.id) {
      return NextResponse.json({ error: 'Donation not found or unauthorized' }, { status: 404 });
    }

    if (donation.status !== 'AVAILABLE') {
      return NextResponse.json({ error: 'Cannot edit accepted donation' }, { status: 400 });
    }

    const { foodType, quantity, expiryTime, description, latitude, longitude } = await request.json();

    if (!foodType || !quantity || !expiryTime || latitude === undefined || longitude === undefined) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const updatedDonation = await prisma.donation.update({
      where: { id },
      data: {
        foodType,
        quantity,
        expiryTime: new Date(expiryTime),
        description,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      },
    });

    return NextResponse.json({ message: 'Donation updated successfully', donation: updatedDonation });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session || session.user.role !== 'donor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const donation = await prisma.donation.findUnique({
      where: { id }
    });

    if (!donation || donation.donorId !== session.user.id) {
      return NextResponse.json({ error: 'Donation not found or unauthorized' }, { status: 404 });
    }

    if (donation.status !== 'AVAILABLE') {
      return NextResponse.json({ error: 'Cannot delete accepted donation' }, { status: 400 });
    }

    await prisma.donation.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Donation deleted successfully' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}