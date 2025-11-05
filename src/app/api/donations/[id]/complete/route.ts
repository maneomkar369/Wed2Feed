import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { notifyDonationCompleted } from '@/lib/notifications';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions as any) as any;
    if (!session || session.user.role !== 'ngo') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { feedback } = await request.json();

    const donation = await prisma.donation.findUnique({
      where: { id }
    });

    if (!donation || donation.ngoId !== session.user.id ||
        (donation.status !== 'ACCEPTED' && donation.status !== 'COLLECTED')) {
      return NextResponse.json({ error: 'Donation not found or not in correct status' }, { status: 400 });
    }

    await prisma.donation.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        feedback: feedback || null,
      },
    });

    // Create notifications
    await notifyDonationCompleted(id);

    return NextResponse.json({ message: 'Donation marked as completed' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}