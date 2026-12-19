-- CreateEnum
CREATE TYPE "LegalOwnerType" AS ENUM ('INDIVIDUAL', 'COMPANY');

-- CreateEnum
CREATE TYPE "SubmitterRole" AS ENUM ('LEGAL_OWNER', 'MANAGER', 'TENANT');

-- CreateEnum
CREATE TYPE "GameCenterOwnerApprovalStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED', 'EXPIRED', 'CANCELED');

-- CreateEnum
CREATE TYPE "GameCenterAdminReviewStatus" AS ENUM ('NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "GameCenterOperationalStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "OwnershipChangeStatus" AS ENUM ('PENDING_OWNER_APPROVAL', 'PENDING_ADMIN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELED');

-- CreateEnum
CREATE TYPE "OwnerApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED', 'CANCELED');

-- CreateEnum
CREATE TYPE "DocumentReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterEnum
BEGIN;
CREATE TYPE "MemberRole_new" AS ENUM ('PANEL_OWNER', 'MANAGER', 'STAFF');
ALTER TABLE "GameCenterMember" ALTER COLUMN "role" TYPE "MemberRole_new" USING ("role"::text::"MemberRole_new");
ALTER TYPE "MemberRole" RENAME TO "MemberRole_old";
ALTER TYPE "MemberRole_new" RENAME TO "MemberRole";
DROP TYPE "public"."MemberRole_old";
COMMIT;

-- DropIndex
DROP INDEX "GameCenter_status_idx";

-- AlterTable
ALTER TABLE "GameCenter" DROP COLUMN "ownerName",
DROP COLUMN "rejectionReason",
DROP COLUMN "reviewedAt",
DROP COLUMN "status",
ADD COLUMN     "adminRejectionReason" TEXT,
ADD COLUMN     "adminReviewStatus" "GameCenterAdminReviewStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
ADD COLUMN     "adminReviewedAt" TIMESTAMP(3),
ADD COLUMN     "operationalStatus" "GameCenterOperationalStatus" NOT NULL DEFAULT 'INACTIVE',
ADD COLUMN     "ownerApprovalStatus" "GameCenterOwnerApprovalStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
ADD COLUMN     "ownerApprovalUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "panelOwnerId" TEXT NOT NULL,
ADD COLUMN     "publicId" TEXT NOT NULL,
ADD COLUMN     "submitterRole" "SubmitterRole" NOT NULL;

-- AlterTable
ALTER TABLE "GameCenterMember" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- DropEnum
DROP TYPE "GameCenterStatus";

-- CreateTable
CREATE TABLE "LegalOwner" (
    "id" TEXT NOT NULL,
    "type" "LegalOwnerType" NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "nationalIdEncrypted" TEXT,
    "companyName" TEXT,
    "companyRegistrationNumber" TEXT,
    "companyNationalId" TEXT,
    "representativeFirstName" TEXT,
    "representativeLastName" TEXT,
    "representativeNationalIdEncrypted" TEXT,
    "identityVerificationStatus" TEXT,
    "identityProviderReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LegalOwner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameCenterOwnership" (
    "id" TEXT NOT NULL,
    "gameCenterId" TEXT NOT NULL,
    "legalOwnerId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameCenterOwnership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameCenterOwnershipChange" (
    "id" TEXT NOT NULL,
    "gameCenterId" TEXT NOT NULL,
    "previousOwnerId" TEXT,
    "newOwnerId" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "status" "OwnershipChangeStatus" NOT NULL DEFAULT 'PENDING_OWNER_APPROVAL',
    "reason" TEXT,
    "rejectionReason" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameCenterOwnershipChange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameCenterOwnerApproval" (
    "id" TEXT NOT NULL,
    "gameCenterId" TEXT NOT NULL,
    "legalOwnerId" TEXT NOT NULL,
    "ownershipChangeId" TEXT,
    "tokenHash" TEXT NOT NULL,
    "status" "OwnerApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "respondedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameCenterOwnerApproval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameCenterDocument" (
    "id" TEXT NOT NULL,
    "gameCenterId" TEXT NOT NULL,
    "legalOwnerId" TEXT,
    "ownershipChangeId" TEXT,
    "documentType" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "reviewStatus" "DocumentReviewStatus" NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "uploadedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "GameCenterDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameCenterApplicationRevision" (
    "id" TEXT NOT NULL,
    "gameCenterId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "submitterRole" "SubmitterRole" NOT NULL,
    "dataSnapshot" JSONB NOT NULL,
    "ownerApprovalStatus" "GameCenterOwnerApprovalStatus" NOT NULL,
    "adminReviewStatus" "GameCenterAdminReviewStatus" NOT NULL,
    "ownerRejectionReason" TEXT,
    "adminRejectionReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameCenterApplicationRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameCenterPublicIdReservation" (
    "id" TEXT NOT NULL,
    "gameCenterId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "reservedUntil" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameCenterPublicIdReservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LegalOwner_type_idx" ON "LegalOwner"("type");

-- CreateIndex
CREATE INDEX "GameCenterOwnership_gameCenterId_endedAt_idx" ON "GameCenterOwnership"("gameCenterId", "endedAt");

-- CreateIndex
CREATE INDEX "GameCenterOwnership_legalOwnerId_idx" ON "GameCenterOwnership"("legalOwnerId");

-- CreateIndex
CREATE INDEX "GameCenterOwnershipChange_gameCenterId_status_idx" ON "GameCenterOwnershipChange"("gameCenterId", "status");

-- CreateIndex
CREATE INDEX "GameCenterOwnershipChange_newOwnerId_idx" ON "GameCenterOwnershipChange"("newOwnerId");

-- CreateIndex
CREATE UNIQUE INDEX "GameCenterOwnerApproval_ownershipChangeId_key" ON "GameCenterOwnerApproval"("ownershipChangeId");

-- CreateIndex
CREATE UNIQUE INDEX "GameCenterOwnerApproval_tokenHash_key" ON "GameCenterOwnerApproval"("tokenHash");

-- CreateIndex
CREATE INDEX "GameCenterOwnerApproval_gameCenterId_status_idx" ON "GameCenterOwnerApproval"("gameCenterId", "status");

-- CreateIndex
CREATE INDEX "GameCenterOwnerApproval_legalOwnerId_idx" ON "GameCenterOwnerApproval"("legalOwnerId");

-- CreateIndex
CREATE INDEX "GameCenterOwnerApproval_expiresAt_idx" ON "GameCenterOwnerApproval"("expiresAt");

-- CreateIndex
CREATE INDEX "GameCenterDocument_gameCenterId_reviewStatus_idx" ON "GameCenterDocument"("gameCenterId", "reviewStatus");

-- CreateIndex
CREATE INDEX "GameCenterDocument_legalOwnerId_idx" ON "GameCenterDocument"("legalOwnerId");

-- CreateIndex
CREATE INDEX "GameCenterDocument_ownershipChangeId_idx" ON "GameCenterDocument"("ownershipChangeId");

-- CreateIndex
CREATE INDEX "GameCenterApplicationRevision_gameCenterId_submittedAt_idx" ON "GameCenterApplicationRevision"("gameCenterId", "submittedAt");

-- CreateIndex
CREATE UNIQUE INDEX "GameCenterApplicationRevision_gameCenterId_version_key" ON "GameCenterApplicationRevision"("gameCenterId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "GameCenterPublicIdReservation_publicId_key" ON "GameCenterPublicIdReservation"("publicId");

-- CreateIndex
CREATE INDEX "GameCenterPublicIdReservation_gameCenterId_idx" ON "GameCenterPublicIdReservation"("gameCenterId");

-- CreateIndex
CREATE INDEX "GameCenterPublicIdReservation_reservedUntil_idx" ON "GameCenterPublicIdReservation"("reservedUntil");

-- CreateIndex
CREATE UNIQUE INDEX "GameCenter_publicId_key" ON "GameCenter"("publicId");

-- CreateIndex
CREATE INDEX "GameCenter_ownerApprovalStatus_idx" ON "GameCenter"("ownerApprovalStatus");

-- CreateIndex
CREATE INDEX "GameCenter_adminReviewStatus_idx" ON "GameCenter"("adminReviewStatus");

-- CreateIndex
CREATE INDEX "GameCenter_operationalStatus_idx" ON "GameCenter"("operationalStatus");

-- CreateIndex
CREATE INDEX "GameCenter_panelOwnerId_idx" ON "GameCenter"("panelOwnerId");

-- CreateIndex
CREATE INDEX "GameCenterMember_gameCenterId_role_idx" ON "GameCenterMember"("gameCenterId", "role");

-- AddForeignKey
ALTER TABLE "GameCenter" ADD CONSTRAINT "GameCenter_panelOwnerId_fkey" FOREIGN KEY ("panelOwnerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnership" ADD CONSTRAINT "GameCenterOwnership_gameCenterId_fkey" FOREIGN KEY ("gameCenterId") REFERENCES "GameCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnership" ADD CONSTRAINT "GameCenterOwnership_legalOwnerId_fkey" FOREIGN KEY ("legalOwnerId") REFERENCES "LegalOwner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnershipChange" ADD CONSTRAINT "GameCenterOwnershipChange_gameCenterId_fkey" FOREIGN KEY ("gameCenterId") REFERENCES "GameCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnershipChange" ADD CONSTRAINT "GameCenterOwnershipChange_previousOwnerId_fkey" FOREIGN KEY ("previousOwnerId") REFERENCES "LegalOwner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnershipChange" ADD CONSTRAINT "GameCenterOwnershipChange_newOwnerId_fkey" FOREIGN KEY ("newOwnerId") REFERENCES "LegalOwner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnershipChange" ADD CONSTRAINT "GameCenterOwnershipChange_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnershipChange" ADD CONSTRAINT "GameCenterOwnershipChange_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnerApproval" ADD CONSTRAINT "GameCenterOwnerApproval_gameCenterId_fkey" FOREIGN KEY ("gameCenterId") REFERENCES "GameCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnerApproval" ADD CONSTRAINT "GameCenterOwnerApproval_legalOwnerId_fkey" FOREIGN KEY ("legalOwnerId") REFERENCES "LegalOwner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterOwnerApproval" ADD CONSTRAINT "GameCenterOwnerApproval_ownershipChangeId_fkey" FOREIGN KEY ("ownershipChangeId") REFERENCES "GameCenterOwnershipChange"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterDocument" ADD CONSTRAINT "GameCenterDocument_gameCenterId_fkey" FOREIGN KEY ("gameCenterId") REFERENCES "GameCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterDocument" ADD CONSTRAINT "GameCenterDocument_legalOwnerId_fkey" FOREIGN KEY ("legalOwnerId") REFERENCES "LegalOwner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterDocument" ADD CONSTRAINT "GameCenterDocument_ownershipChangeId_fkey" FOREIGN KEY ("ownershipChangeId") REFERENCES "GameCenterOwnershipChange"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterDocument" ADD CONSTRAINT "GameCenterDocument_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterDocument" ADD CONSTRAINT "GameCenterDocument_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterApplicationRevision" ADD CONSTRAINT "GameCenterApplicationRevision_gameCenterId_fkey" FOREIGN KEY ("gameCenterId") REFERENCES "GameCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterApplicationRevision" ADD CONSTRAINT "GameCenterApplicationRevision_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameCenterPublicIdReservation" ADD CONSTRAINT "GameCenterPublicIdReservation_gameCenterId_fkey" FOREIGN KEY ("gameCenterId") REFERENCES "GameCenter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
