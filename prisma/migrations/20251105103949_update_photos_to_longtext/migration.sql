-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('DONOR', 'NGO', 'ADMIN') NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `verified` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    INDEX `User_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Donation` (
    `id` VARCHAR(191) NOT NULL,
    `foodType` VARCHAR(191) NOT NULL,
    `quantity` VARCHAR(191) NOT NULL,
    `expiryTime` DATETIME(3) NOT NULL,
    `description` TEXT NULL,
    `photos` LONGTEXT NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `status` ENUM('AVAILABLE', 'ACCEPTED', 'COLLECTED', 'COMPLETED') NOT NULL DEFAULT 'AVAILABLE',
    `acceptedAt` DATETIME(3) NULL,
    `collectedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `feedback` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `donorId` VARCHAR(191) NOT NULL,
    `ngoId` VARCHAR(191) NULL,

    INDEX `Donation_donorId_idx`(`donorId`),
    INDEX `Donation_ngoId_idx`(`ngoId`),
    INDEX `Donation_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Donation` ADD CONSTRAINT `Donation_donorId_fkey` FOREIGN KEY (`donorId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Donation` ADD CONSTRAINT `Donation_ngoId_fkey` FOREIGN KEY (`ngoId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
