
import "dotenv/config";
import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/password";
import { normalizeEmail, normalizePhone } from "../lib/validation";

async function main() {
  const firstName = process.env.ADMIN_FIRST_NAME?.trim();
  const lastName = process.env.ADMIN_LAST_NAME?.trim();
  const email = normalizeEmail(process.env.ADMIN_EMAIL ?? "");
  const phone = normalizePhone(process.env.ADMIN_PHONE ?? "");
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!firstName || !lastName || !email || !phone || password.length < 12) {
    throw new Error("Missing information or password is shorter than 12 characters.");
  }

  const existingAdmin = await prisma.user.findFirst({
    where: { accountType: "ADMIN" },
    select: { id: true },
  });

  if (existingAdmin) {
    throw new Error("An admin account already exists. No account was created.");
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { phone }] },
    select: { id: true },
  });

  if (existingUser) {
    throw new Error("This email or phone number is already registered.");
  }

  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      phone,
      passwordHash: await hashPassword(password),
      accountType: "ADMIN",
      adminProfile: {
        create: {
          isOwner: true,
        },
      },
    },
    select: {
      id: true,
      email: true,
      phone: true,
    },
  });

  console.log("Main admin account created successfully.");
  console.log("Email:", user.email);
  console.log("Phone:", user.phone);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
