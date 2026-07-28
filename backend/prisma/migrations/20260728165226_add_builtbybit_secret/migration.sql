-- CreateTable
CREATE TABLE `BuiltByBitProduct` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `resourceId` VARCHAR(191) NOT NULL,
    `secret` VARCHAR(64) NOT NULL,
    `licenseScope` VARCHAR(191) NULL,
    `ipLimit` INTEGER NULL,
    `expirationDays` INTEGER NULL,
    `validationPoints` INTEGER NULL,
    `validationLimit` INTEGER NULL,
    `replenishAmount` INTEGER NULL,
    `replenishInterval` ENUM('TEN_SECONDS', 'MINUTE', 'HOUR', 'DAY') NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `BuiltByBitProduct_secret_key`(`secret`),
    UNIQUE INDEX `BuiltByBitProduct_userId_resourceId_key`(`userId`, `resourceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BuiltByBitProduct` ADD CONSTRAINT `BuiltByBitProduct_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
