import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import { hashPassword } from "../lib/password";
import {
  cleanName,
  isValidName,
  normalizeEmail,
  normalizePhone,
} from "../lib/validation";
import { PRESET_ROLES } from "../lib/permissions";

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    for (const role of PRESET_ROLES) {
      await prisma.adminRole.upsert({
        where: { name: role.name },
        update: {},
        create: {
          name: role.name,
          description: role.description,
          permissions: role.permissions,
          isSystem: true,
        },
      });
    }

    const existingOwner = await prisma.adminProfile.findFirst({
      where: { isOwner: true },
    });
    if (existingOwner) {
      console.log("Owner already exists. Roles are up to date. Nothing else to do.");
      return;
    }

    const firstName = cleanName(process.env.OWNER_FIRST_NAME ?? "");
    const lastName = cleanName(process.env.OWNER_LAST_NAME ?? "");
    const phone = normalizePhone(process.env.OWNER_PHONE ?? "");
    const email = normalizeEmail(process.env.OWNER_EMAIL ?? "");
    const password = process.env.OWNER_PASSWORD ?? "";

    if (!isValidName(firstName) || !isValidName(lastName)) {
      fail("OWNER_FIRST_NAME and OWNER_LAST_NAME must be 2 to 50 characters.");
    }
    if (!phone) fail("OWNER_PHONE is not a valid Iranian mobile number.");
    if (!email) fail("OWNER_EMAIL is not a valid email.");
    if (password.length < 12) fail("OWNER_PASSWORD must be at least 12 characters.");

    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        phone,
        email,
        passwordHash: await hashPassword(password),
        accountType: "ADMIN",
        emailVerifiedAt: new Date(),
        phoneVerifiedAt: new Date(),
        adminProfile: { create: { isOwner: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "owner.created",
        entity: "User",
        entityId: user.id,
      },
    });

    console.log(`Owner created: ${email}`);
    console.log("Now delete the OWNER_* lines from your .env file.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});