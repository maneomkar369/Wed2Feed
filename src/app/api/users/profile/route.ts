import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        latitude: true,
        longitude: true,
        verified: true,
        description: true,
        website: true,
        operatingHours: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate statistics for NGOs
    let totalDonationsAccepted = 0;
    let totalDonationsCompleted = 0;
    let rating = 0;

    if (user.role === 'NGO') {
      const acceptedDonations = await prisma.donation.count({
        where: { ngoId: user.id, status: { in: ['ACCEPTED', 'COLLECTED', 'COMPLETED'] } },
      });
      const completedDonations = await prisma.donation.count({
        where: { ngoId: user.id, status: 'COMPLETED' },
      });

      totalDonationsAccepted = acceptedDonations;
      totalDonationsCompleted = completedDonations;

      // Simple rating calculation (you can enhance this)
      rating = totalDonationsCompleted > 0 ? 4.5 : 0;
    }

    const profile = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      latitude: user.latitude,
      longitude: user.longitude,
      verified: user.verified,
      totalDonationsAccepted,
      totalDonationsCompleted,
      rating,
      description: user.description || '',
      website: user.website || '',
      operatingHours: user.operatingHours || '',
    };

    return NextResponse.json(profile);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const updateData: any = {};

    // Extract form fields
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const address = formData.get('address') as string;
    const latitude = formData.get('latitude') as string;
    const longitude = formData.get('longitude') as string;
    const description = formData.get('description') as string;
    const website = formData.get('website') as string;
    const operatingHours = formData.get('operatingHours') as string;

    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (latitude) updateData.latitude = parseFloat(latitude);
    if (longitude) updateData.longitude = parseFloat(longitude);
    if (description !== undefined) updateData.description = description || null;
    if (website !== undefined) updateData.website = website || null;
    if (operatingHours !== undefined) updateData.operatingHours = operatingHours || null;

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    });

    // Calculate updated statistics
    let totalDonationsAccepted = 0;
    let totalDonationsCompleted = 0;
    let rating = 0;

    if (updatedUser.role === 'NGO') {
      const acceptedDonations = await prisma.donation.count({
        where: { ngoId: updatedUser.id, status: { in: ['ACCEPTED', 'COLLECTED', 'COMPLETED'] } },
      });
      const completedDonations = await prisma.donation.count({
        where: { ngoId: updatedUser.id, status: 'COMPLETED' },
      });

      totalDonationsAccepted = acceptedDonations;
      totalDonationsCompleted = completedDonations;
      rating = totalDonationsCompleted > 0 ? 4.5 : 0;
    }

    const profile = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      address: updatedUser.address,
      latitude: updatedUser.latitude,
      longitude: updatedUser.longitude,
      verified: updatedUser.verified,
      totalDonationsAccepted,
      totalDonationsCompleted,
      rating,
      description: updatedUser.description || '',
      website: updatedUser.website || '',
      operatingHours: updatedUser.operatingHours || '',
    };

    return NextResponse.json(profile);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}