
import "dotenv/config";
import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/password";

const ADMIN_EMAIL = "44mortezalak4@gmail.com";

function readHidden(label: string): Promise<string> {
  const input = process.stdin;

  if (!input.isTTY || typeof input.setRawMode !== "function") {
    throw new Error("Run this script in a terminal.");
  }

  return new Promise((resolve, reject) => {
    let value = "";

    process.stdout.write(label);
    input.setEncoding("utf8");
    input.setRawMode(true);
    input.resume();

    const cleanup = () => {
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\u0003") {
          cleanup();
          reject(new Error("Operation cancelled."));
          return;
        }

        if (char === "\r" || char === "\n") {
          cleanup();
          resolve(value);
          return;
        }

        if (char === "\u007f" || char === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }

        if (char >= " ") {
          value += char;
          process.stdout.write("*");
        }
      }
    };

    input.on("data", onData);
  });
}

async function main() {
  const user = await prisma.user.findFirst({
    where: {
      email: ADMIN_EMAIL,
      accountType: "ADMIN",
    },
    select: {
      id: true,
      email: true,
    },
  });

  if (!user) {
    throw new Error("Admin account was not found. No changes were made.");
  }

  console.log("Admin account found:", user.email);

  const password = await readHidden("New password (minimum 12 characters): ");

  if (password.length < 12) {
    throw new Error("Password must contain at least 12 characters.");
  }

  const confirmation = await readHidden("Confirm new password: ");

  if (password !== confirmation) {
    throw new Error("Passwords do not match. No changes were made.");
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  console.log("Admin password updated successfully.");
}

main()
  .catch((error) => {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
