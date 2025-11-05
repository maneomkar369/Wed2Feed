import prisma from './prisma';

export type NotificationType = 'DONATION_POSTED' | 'DONATION_ACCEPTED' | 'DONATION_COLLECTED' | 'DONATION_COMPLETED' | 'DONATION_EXPIRED' | 'NGO_VERIFIED' | 'SYSTEM_MESSAGE';

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  donationId?: string
) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        donationId,
      },
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

export async function notifyDonationPosted(donationId: string) {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: { donor: true },
    });

    if (!donation) return;

    // Notify nearby NGOs (simplified - in a real app you'd use geolocation)
    const ngos = await prisma.user.findMany({
      where: {
        role: 'NGO',
        verified: true,
      },
    });

    const notifications = ngos.map(ngo =>
      createNotification(
        ngo.id,
        'DONATION_POSTED',
        'New Donation Available',
        `${donation.donor.name} posted ${donation.quantity} of ${donation.foodType}`,
        donationId
      )
    );

    await Promise.all(notifications);
  } catch (error) {
    console.error('Error notifying donation posted:', error);
  }
}

export async function notifyDonationAccepted(donationId: string) {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: { donor: true, ngo: true },
    });

    if (!donation || !donation.ngo || !donation.ngoId) return;

    // Notify donor
    await createNotification(
      donation.donorId,
      'DONATION_ACCEPTED',
      'Donation Accepted',
      `${donation.ngo.name} has accepted your ${donation.foodType} donation`,
      donationId
    );

    // Notify NGO
    await createNotification(
      donation.ngoId,
      'DONATION_ACCEPTED',
      'Donation Accepted',
      `You have accepted ${donation.donor.name}'s ${donation.foodType} donation`,
      donationId
    );
  } catch (error) {
    console.error('Error notifying donation accepted:', error);
  }
}

export async function notifyDonationCollected(donationId: string) {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: { donor: true, ngo: true },
    });

    if (!donation || !donation.ngo || !donation.ngoId) return;

    // Notify donor
    await createNotification(
      donation.donorId,
      'DONATION_COLLECTED',
      'Donation Collected',
      `${donation.ngo.name} has collected your ${donation.foodType} donation`,
      donationId
    );

    // Notify NGO
    await createNotification(
      donation.ngoId,
      'DONATION_COLLECTED',
      'Donation Collected',
      `You have collected ${donation.donor.name}'s ${donation.foodType} donation`,
      donationId
    );
  } catch (error) {
    console.error('Error notifying donation collected:', error);
  }
}

export async function notifyDonationCompleted(donationId: string) {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: { donor: true, ngo: true },
    });

    if (!donation || !donation.ngo || !donation.ngoId) return;

    // Notify donor
    await createNotification(
      donation.donorId,
      'DONATION_COMPLETED',
      'Donation Completed',
      `Your ${donation.foodType} donation has been successfully distributed by ${donation.ngo.name}`,
      donationId
    );

    // Notify NGO
    await createNotification(
      donation.ngoId,
      'DONATION_COMPLETED',
      'Donation Completed',
      `${donation.donor.name}'s ${donation.foodType} donation has been completed`,
      donationId
    );
  } catch (error) {
    console.error('Error notifying donation completed:', error);
  }
}

export async function notifyNGOVerified(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    await createNotification(
      userId,
      'NGO_VERIFIED',
      'NGO Account Verified',
      'Your NGO account has been verified and you can now accept donations',
    );
  } catch (error) {
    console.error('Error notifying NGO verified:', error);
  }
}