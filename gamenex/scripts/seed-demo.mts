
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import { hashPassword } from "../lib/password";

const OWNER_EMAIL = "demo-owner@gamenex.test";
const PLAYER_EMAIL = "demo-player@gamenex.test";

type CenterSeed = {
  name: string;
  city: string;
  devices: number;
  adminReviewStatus: "PENDING" | "APPROVED" | "REJECTED";
  operationalStatus: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  reason?: string;
};

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    if (process.argv.includes("--clear")) {
      const users = await prisma.user.findMany({
        where: { email: { endsWith: "@gamenex.test" } },
        select: { id: true },
      });

      const userIds = users.map((user) => user.id);

      const centers = await prisma.gameCenter.findMany({
        where: { createdById: { in: userIds } },
        select: {
          id: true,
          ownershipHistory: {
            select: { legalOwnerId: true },
          },
        },
      });

      const centerIds = centers.map((center) => center.id);
      const legalOwnerIds = [
        ...new Set(
          centers.flatMap((center) =>
            center.ownershipHistory.map((ownership) => ownership.legalOwnerId)
          )
        ),
      ];

      await prisma.$transaction(async (tx) => {
        await tx.gameCenterOwnerApproval.deleteMany({
          where: { gameCenterId: { in: centerIds } },
        });

        await tx.gameCenterOwnership.deleteMany({
          where: { gameCenterId: { in: centerIds } },
        });

        await tx.gameCenterApplicationRevision.deleteMany({
          where: { gameCenterId: { in: centerIds } },
        });

        await tx.gameCenter.deleteMany({
          where: { id: { in: centerIds } },
        });

        await tx.legalOwner.deleteMany({
          where: { id: { in: legalOwnerIds } },
        });

        await tx.user.deleteMany({
          where: { id: { in: userIds } },
        });
      });

      console.log("Demo data removed.");
      return;
    }

    const existing = await prisma.user.findUnique({
      where: { email: OWNER_EMAIL },
    });

    if (existing) {
      console.log("Demo data already exists. Use --clear to remove it first.");
      return;
    }

    const passwordHash = await hashPassword("DemoPass12345");

    const owner = await prisma.user.create({
      data: {
        firstName: "نمونه",
        lastName: "مالک",
        phone: "09000000001",
        email: OWNER_EMAIL,
        passwordHash,
        accountType: "GAMENET_OWNER",
      },
    });

    await prisma.user.create({
      data: {
        firstName: "نمونه",
        lastName: "بازیکن",
        phone: "09000000002",
        email: PLAYER_EMAIL,
        passwordHash,
        accountType: "PLAYER",
      },
    });

    const centers: CenterSeed[] = [
      {
        name: "گیم‌نت آرمان",
        city: "تهران",
        devices: 12,
        adminReviewStatus: "PENDING",
        operationalStatus: "INACTIVE",
      },
      {
        name: "گیم‌نت پارس",
        city: "شیراز",
        devices: 20,
        adminReviewStatus: "PENDING",
        operationalStatus: "INACTIVE",
      },
      {
        name: "گیم‌نت ستاره",
        city: "اصفهان",
        devices: 8,
        adminReviewStatus: "APPROVED",
        operationalStatus: "ACTIVE",
      },
      {
        name: "گیم‌نت نوین",
        city: "مشهد",
        devices: 15,
        adminReviewStatus: "REJECTED",
        operationalStatus: "INACTIVE",
        reason: "اطلاعات تماس کامل نیست.",
      },
      {
        name: "گیم‌نت آریا",
        city: "تبریز",
        devices: 10,
        adminReviewStatus: "APPROVED",
        operationalStatus: "SUSPENDED",
      },
    ];

    for (const [index, center] of centers.entries()) {
      const legalOwner = await prisma.legalOwner.create({
        data: {
          type: "INDIVIDUAL",
          firstName: "نمونه",
          lastName: "مالک",
          phone: owner.phone,
          email: owner.email,
        },
      });

      const created = await prisma.gameCenter.create({
        data: {
          name: center.name,
          publicId: `GX-DEMO-${index + 1}`,
          phone: owner.phone,
          province: "نمونه",
          city: center.city,
          address: "آدرس نمونه برای آزمایش",
          type: "گیم‌نت",
          deviceCount: center.devices,
          submitterRole: "LEGAL_OWNER",
          ownerApprovalStatus: "NOT_REQUIRED",
          adminReviewStatus: center.adminReviewStatus,
          operationalStatus: center.operationalStatus,
          adminRejectionReason: center.reason ?? null,
          adminReviewedAt:
            center.adminReviewStatus === "PENDING" ? null : new Date(),
          createdById: owner.id,
          panelOwnerId: owner.id,
          members: {
            create: {
              userId: owner.id,
              role: "PANEL_OWNER",
            },
          },
        },
      });

      await prisma.gameCenterOwnership.create({
        data: {
          gameCenterId: created.id,
          legalOwnerId: legalOwner.id,
        },
      });
    }

    console.log(
      "Demo data created (password for demo users: DemoPass12345)."
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
