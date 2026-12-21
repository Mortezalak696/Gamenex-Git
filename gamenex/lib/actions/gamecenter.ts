
"use server";

import provinces from "@/lib/data/iran-provinces.json";
import cities from "@/lib/data/iran-cities.json";
import { createHash, randomBytes } from "node:crypto";
import type { GameCenterFormState } from "@/lib/gamecenter-types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireViewer } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { cleanName, normalizeEmail, normalizePhone, toEnglishDigits } from "@/lib/validation";
function isSubmitterRole(
  value: string
): value is "LEGAL_OWNER" | "MANAGER" | "TENANT" {
  return (
    value === "LEGAL_OWNER" ||
    value === "MANAGER" ||
    value === "TENANT"
  );
}
function getValue(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function createPublicId(): string {
  return `GX-${randomBytes(5).toString("hex").toUpperCase()}`;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createGameCenterAction(
  _prev: GameCenterFormState,
  formData: FormData
): Promise<GameCenterFormState> {
  const viewer = await requireViewer();

  if (viewer.accountType !== "GAMENET_OWNER") {
    return { error: "فقط صاحب حساب گیم‌نت می‌تواند درخواست ثبت کند." };
  }

  const name = cleanName(getValue(formData, "name"));
  const phoneRaw = getValue(formData, "phone");
  const phone = normalizePhone(phoneRaw) ?? "";
  const province = cleanName(getValue(formData, "province"));
  const city = cleanName(getValue(formData, "city"));
  const address = getValue(formData, "address");
  const type = cleanName(getValue(formData, "type"));
  const deviceRaw = toEnglishDigits(getValue(formData, "deviceCount"));
  const description = getValue(formData, "description");

  const submitterRole = getValue(formData, "submitterRole");
  const legalOwnerType = getValue(formData, "legalOwnerType");

  const ownerFirstName = cleanName(getValue(formData, "ownerFirstName"));
  const ownerLastName = cleanName(getValue(formData, "ownerLastName"));
  const ownerPhoneRaw = getValue(formData, "ownerPhone");
  const ownerPhone = normalizePhone(ownerPhoneRaw) ?? "";
  const ownerEmailRaw = getValue(formData, "ownerEmail");
  const ownerEmail = ownerEmailRaw ? normalizeEmail(ownerEmailRaw) : null;

  const companyName = cleanName(getValue(formData, "companyName"));
  const companyRegistrationNumber = cleanName(
    getValue(formData, "companyRegistrationNumber")
  );
  const representativeFirstName = cleanName(
    getValue(formData, "representativeFirstName")
  );
  const representativeLastName = cleanName(
    getValue(formData, "representativeLastName")
  );

  const deviceCount = Number(deviceRaw);

  const values: Record<string, string> = {
    name,
    phone: phoneRaw,
    province,
    city,
    address,
    type,
    deviceCount: deviceRaw,
    description,
    submitterRole,
    legalOwnerType,
    ownerFirstName,
    ownerLastName,
    ownerPhone: ownerPhoneRaw,
    ownerEmail: ownerEmailRaw,
    companyName,
    companyRegistrationNumber,
    representativeFirstName,
    representativeLastName,
  };

  const fieldErrors: Record<string, string> = {};

  if (name.length < 2 || name.length > 100) {
    fieldErrors.name = "نام گیم‌نت باید بین ۲ تا ۱۰۰ حرف باشد.";
  }

  if (!phone) {
    fieldErrors.phone = "شماره تماس گیم‌نت معتبر نیست.";
  }

  const provinceData = provinces.find(
  (item) => item.name === province
);

if (!provinceData) {
  fieldErrors.province = "استان انتخاب‌شده معتبر نیست.";
}

const provinceCityRecords = provinceData
  ? cities.filter((item) => item.province_id === provinceData.id)
  : [];

const originalCityNames = new Set(
  provinceCityRecords.map((item) => item.name.trim())
);

const validCityNames = new Set(
  provinceCityRecords
    .map((item) => item.name.trim())
    .filter((name) => {
      const baseName = name.replace(/[۰-۹٠-٩0-9]+$/u, "").trim();
      return !(baseName !== name && originalCityNames.has(baseName));
    })
);

if (!validCityNames.has(city)) {
  fieldErrors.city = "شهر انتخاب‌شده متعلق به استان انتخاب‌شده نیست.";
}

  if (address.length < 8 || address.length > 300) {
    fieldErrors.address = "آدرس باید بین ۸ تا ۳۰۰ حرف باشد.";
  }

  if (type.length < 2 || type.length > 60) {
    fieldErrors.type = "نوع مجموعه را مشخص کنید.";
  }

  if (!Number.isInteger(deviceCount) || deviceCount < 1 || deviceCount > 500) {
    fieldErrors.deviceCount = "تعداد دستگاه باید بین ۱ تا ۵۰۰ باشد.";
  }

  if (description.length > 1000) {
    fieldErrors.description = "توضیحات حداکثر می‌تواند ۱۰۰۰ حرف باشد.";
  }

  if (!isSubmitterRole(submitterRole)) {
  fieldErrors.submitterRole = "نقش ثبت‌کننده معتبر نیست.";
}

  if (!["INDIVIDUAL", "COMPANY"].includes(legalOwnerType)) {
    fieldErrors.legalOwnerType = "نوع مالک قانونی معتبر نیست.";
  }

  if (legalOwnerType === "INDIVIDUAL") {
    if (ownerFirstName.length < 2 || ownerFirstName.length > 50) {
      fieldErrors.ownerFirstName = "نام مالک قانونی را درست وارد کنید.";
    }

    if (ownerLastName.length < 2 || ownerLastName.length > 50) {
      fieldErrors.ownerLastName = "نام خانوادگی مالک قانونی را درست وارد کنید.";
    }

    if (!ownerPhone) {
      fieldErrors.ownerPhone = "شماره تماس مالک قانونی معتبر نیست.";
    }
  }

  if (legalOwnerType === "COMPANY") {
    if (companyName.length < 2 || companyName.length > 150) {
      fieldErrors.companyName = "نام شرکت را درست وارد کنید.";
    }

    if (
      representativeFirstName.length < 2 ||
      representativeFirstName.length > 50
    ) {
      fieldErrors.representativeFirstName = "نام نماینده شرکت را وارد کنید.";
    }

    if (
      representativeLastName.length < 2 ||
      representativeLastName.length > 50
    ) {
      fieldErrors.representativeLastName =
        "نام خانوادگی نماینده شرکت را وارد کنید.";
    }

    if (!ownerPhone) {
      fieldErrors.ownerPhone = "شماره تماس مالک قانونی معتبر نیست.";
    }
  }

  if (ownerEmailRaw && !ownerEmail) {
    fieldErrors.ownerEmail = "ایمیل مالک قانونی معتبر نیست.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }
  const validSubmitterRole = submitterRole as
  | "LEGAL_OWNER"
  | "MANAGER"
  | "TENANT";
  const ownerApprovalRequired = submitterRole !== "LEGAL_OWNER";
  const ownerApprovalStatus = ownerApprovalRequired ? "PENDING" : "NOT_REQUIRED";
  const adminReviewStatus = ownerApprovalRequired ? "NOT_SUBMITTED" : "PENDING";

  let centerId: string;

  try {
    const center = await prisma.$transaction(async (tx) => {
      const legalOwner = await tx.legalOwner.create({
        data:
          legalOwnerType === "INDIVIDUAL"
            ? {
                type: "INDIVIDUAL",
                firstName: ownerFirstName,
                lastName: ownerLastName,
                phone: ownerPhone,
                email: ownerEmail,
              }
            : {
                type: "COMPANY",
                companyName,
                companyRegistrationNumber:
                  companyRegistrationNumber || null,
                phone: ownerPhone,
                email: ownerEmail,
                representativeFirstName,
                representativeLastName,
              },
      });

      const created = await tx.gameCenter.create({
        data: {
          name,
          publicId: createPublicId(),
          phone,
          province,
          city,
          address,
          type,
          deviceCount,
          description: description || null,
          submitterRole: validSubmitterRole,
          ownerApprovalStatus,
          adminReviewStatus,
          operationalStatus: "INACTIVE",
          createdById: viewer.id,
          panelOwnerId: viewer.id,
        },
      });

      await tx.gameCenterOwnership.create({
        data: {
          gameCenterId: created.id,
          legalOwnerId: legalOwner.id,
        },
      });

      await tx.gameCenterMember.create({
        data: {
          gameCenterId: created.id,
          userId: viewer.id,
          role: "PANEL_OWNER",
        },
      });

      if (ownerApprovalRequired) {
        const rawToken = randomBytes(32).toString("base64url");

        await tx.gameCenterOwnerApproval.create({
          data: {
            gameCenterId: created.id,
            legalOwnerId: legalOwner.id,
            tokenHash: hashToken(rawToken),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            status: "PENDING",
          },
        });
      }

      await tx.gameCenterApplicationRevision.create({
        data: {
          gameCenterId: created.id,
          submittedById: viewer.id,
          version: 1,
          submitterRole: validSubmitterRole,
          dataSnapshot: {
            name,
            phone,
            province,
            city,
            address,
            type,
            deviceCount,
            description: description || null,
            legalOwnerType,
            ownerFirstName:
              legalOwnerType === "INDIVIDUAL" ? ownerFirstName : null,
            ownerLastName:
              legalOwnerType === "INDIVIDUAL" ? ownerLastName : null,
            ownerPhone,
            ownerEmail,
            companyName:
              legalOwnerType === "COMPANY" ? companyName : null,
            companyRegistrationNumber:
              legalOwnerType === "COMPANY"
                ? companyRegistrationNumber || null
                : null,
            representativeFirstName:
              legalOwnerType === "COMPANY"
                ? representativeFirstName
                : null,
            representativeLastName:
              legalOwnerType === "COMPANY"
                ? representativeLastName
                : null,
          },
          ownerApprovalStatus,
          adminReviewStatus,
        },
      });

      return created;
    });

    centerId = center.id;
  } catch (error) {
    console.error("gamecenter creation failed", error);

    return {
      error: "ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید.",
      values,
    };
  }

  await writeAudit({
    actorId: viewer.id,
    gameCenterId: centerId,
    action: "gamecenter.submit",
    entity: "GameCenter",
    entityId: centerId,
  });

  revalidatePath("/dashboard");
  revalidatePath("/admin/gamecenters");

  redirect("/dashboard");
}
