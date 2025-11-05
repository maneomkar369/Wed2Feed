import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { notifyDonationAccepted } from '@/lib/notifications';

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

    const donation = await prisma.donation.findUnique({
      where: { id }
    });

    if (!donation || donation.status !== 'AVAILABLE') {
      return NextResponse.json({ error: 'Donation not available' }, { status: 400 });
    }

    await prisma.donation.update({
      where: { id },
      data: {
        status: 'ACCEPTED',
        ngoId: session.user.id,
        acceptedAt: new Date(),
      },
    });

    // Create notifications
    await notifyDonationAccepted(id);

    return NextResponse.json({ message: 'Donation accepted' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}