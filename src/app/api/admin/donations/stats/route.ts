import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions as any) as any;

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get donation statistics
    const totalDonations = await prisma.donation.count();
    const activeDonations = await prisma.donation.count({ where: { status: 'AVAILABLE' } });
    const completedDonations = await prisma.donation.count({ where: { status: 'COMPLETED' } });

    // Calculate food saved and people helped (rough estimates)
    const foodSaved = completedDonations * 5; // 5kg per completed donation
    const peopleHelped = completedDonations * 5; // 5 people per completed donation

    return NextResponse.json({
      totalDonations,
      activeDonations,
      completedDonations,
      foodSaved,
      peopleHelped,
    });
  } catch (error) {
    console.error('Error fetching donation stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}