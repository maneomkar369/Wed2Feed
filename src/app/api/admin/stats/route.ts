import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user statistics
    const totalUsers = await prisma.user.count();
    const totalDonors = await prisma.user.count({ where: { role: 'DONOR' } });
    const totalNGOs = await prisma.user.count({ where: { role: 'NGO' } });

    return NextResponse.json({
      totalUsers,
      totalDonors,
      totalNGOs,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}