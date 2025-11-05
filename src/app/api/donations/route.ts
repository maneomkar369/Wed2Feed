import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { notifyDonationPosted } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session || session.user.role !== 'donor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { foodType, quantity, expiryTime, description, photos, latitude, longitude } = await request.json();

    if (!foodType || !quantity || !expiryTime || latitude === undefined || longitude === undefined) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const donation = await prisma.donation.create({
      data: {
        donorId: session.user.id,
        foodType,
        quantity,
        expiryTime: new Date(expiryTime),
        description,
        photos: photos ? JSON.stringify(photos) : null,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      },
    });

    // Create notifications for nearby NGOs
    await notifyDonationPosted(donation.id);

    return NextResponse.json({ message: 'Donation posted successfully', donation }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let donations;
    if (session.user.role === 'donor') {
      donations = await prisma.donation.findMany({
        where: { donorId: session.user.id },
        include: { ngo: { select: { name: true } } },
      });
    } else if (session.user.role === 'ngo') {
      donations = await prisma.donation.findMany({
        where: { status: 'AVAILABLE' },
        include: { donor: { select: { name: true, phone: true } } },
      });
    } else if (session.user.role === 'admin') {
      donations = await prisma.donation.findMany({
        include: { 
          donor: { select: { name: true } },
          ngo: { select: { name: true } },
        },
      });
    }

    return NextResponse.json(donations);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}