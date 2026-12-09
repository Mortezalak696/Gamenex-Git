import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import { hashPassword } from "../lib/password";

const OWNER_EMAIL = "demo-owner@gamenex.test";
const PLAYER_EMAIL = "demo-player@gamenex.test";

type Status = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "ACTIVE" | "INACTIVE";

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    if (process.argv.includes("--clear")) {
      const users = await prisma.user.findMany({
        where: { email: { endsWith: "@gamenex.test" } },
        select: { id: true },
      });
      const ids = users.map((u) => u.id);
      await prisma.gameCenter.deleteMany({ where: { createdById: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      console.log("Demo data removed.");
      return;
    }

    const existing = await prisma.user.findUnique({ where: { email: OWNER_EMAIL } });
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

    const centers: { name: string; city: string; devices: number; status: Status; reason?: string }[] = [
      { name: "گیم‌نت آرمان", city: "تهران", devices: 12, status: "PENDING" },
      { name: "گیم‌نت پارس", city: "شیراز", devices: 20, status: "PENDING" },
      { name: "گیم‌نت ستاره", city: "اصفهان", devices: 8, status: "APPROVED" },
      { name: "گیم‌نت نوین", city: "مشهد", devices: 15, status: "REJECTED", reason: "اطلاعات تماس کامل نیست." },
      { name: "گیم‌نت آریا", city: "تبریز", devices: 10, status: "SUSPENDED" },
    ];

    for (const c of centers) {
      await prisma.gameCenter.create({
        data: {
          name: c.name,
          ownerName: "نمونه مالک",
          phone: "09000000001",
          province: "نمونه",
          city: c.city,
          address: "آدرس نمونه برای آزمایش",
          type: "گیم‌نت",
          deviceCount: c.devices,
          status: c.status,
          rejectionReason: c.reason ?? null,
          createdById: owner.id,
          members: { create: { userId: owner.id, role: "OWNER" } },
        },
      });
    }

    console.log("Demo data created (password for demo users: DemoPass12345).");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});