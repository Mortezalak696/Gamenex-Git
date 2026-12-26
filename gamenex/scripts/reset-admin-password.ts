import "dotenv/config";
import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/password";
import { normalizeEmail } from "../lib/validation";

async function main() {
  const email = normalizeEmail(process.env.ADMIN_EMAIL ?? "");
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!email || password.length < 12) {
    throw new Error("Email or password is invalid.");
  }

  const admin = await prisma.user.findFirst({
    where: {
      email,
      accountType: "ADMIN",
    },
    select: { id: true },
  });

  if (!admin) {
    throw new Error("Admin account not found.");
  }

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      passwordHash: await hashPassword(password),
    },
  });

  console.log("Admin password updated successfully.");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });