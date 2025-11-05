import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import { notifyNGOVerified } from '@/lib/notifications';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions as any) as any;

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const userId = id;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { verified: true },
    });

    // Create notification for the NGO
    await notifyNGOVerified(userId);

    return NextResponse.json({ message: 'NGO verified successfully', user });
  } catch (error) {
    console.error('Error verifying NGO:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}