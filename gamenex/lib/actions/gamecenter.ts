
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireViewer } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { cleanName, toEnglishDigits } from "@/lib/validation";

export type GameCenterFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialGameCenterState: GameCenterFormState = {};

function getValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function createGameCenterAction(
  _prev: GameCenterFormState,
  formData: FormData
): Promise<GameCenterFormState> {
  const viewer = await requireViewer();

  if (viewer.accountType !== "GAMENET_OWNER") {
    return { error: "فقط صاحب گیم‌نت می‌تواند درخواست ثبت کند." };
  }

  const name = cleanName(getValue(formData, "name"));
  const ownerName = cleanName(getValue(formData, "ownerName"));
  const phoneRaw = getValue(formData, "phone");
  const phone = toEnglishDigits(phoneRaw).replace(/[^\d+]/g, "");
  const province = cleanName(getValue(formData, "province"));
  const city = cleanName(getValue(formData, "city"));
  const address = getValue(formData, "address");
  const type = cleanName(getValue(formData, "type"));
  const deviceRaw = toEnglishDigits(getValue(formData, "deviceCount"));
  const description = getValue(formData, "description");

  const values = {
    name,
    ownerName,
    phone: phoneRaw,
    province,
    city,
    address,
    type,
    deviceCount: deviceRaw,
    description,
  };

  const fieldErrors: Record<string, string> = {};
  const phoneDigits = phone.replace(/\D/g, "");
  const deviceCount = Number(deviceRaw);

  if (name.length < 2 || name.length > 100)
    fieldErrors.name = "نام گیم‌نت باید بین ۲ تا ۱۰۰ حرف باشد.";

  if (ownerName.length < 3 || ownerName.length > 100)
    fieldErrors.ownerName = "نام مسئول را درست وارد کنید.";

  if (phoneDigits.length < 8 || phoneDigits.length > 15)
    fieldErrors.phone = "شماره تماس معتبر وارد کنید.";

  if (province.length < 2 || province.length > 60)
    fieldErrors.province = "استان را درست وارد کنید.";

  if (city.length < 2 || city.length > 60)
    fieldErrors.city = "شهر را درست وارد کنید.";

  if (address.length < 8 || address.length > 300)
    fieldErrors.address = "آدرس باید بین ۸ تا ۳۰۰ حرف باشد.";

  if (type.length < 2 || type.length > 60)
    fieldErrors.type = "نوع مجموعه را مشخص کنید.";

  if (
    !Number.isInteger(deviceCount) ||
    deviceCount < 1 ||
    deviceCount > 500
  ) {
    fieldErrors.deviceCount = "تعداد دستگاه باید بین ۱ تا ۵۰۰ باشد.";
  }

  if (description.length > 1000)
    fieldErrors.description = "توضیحات حداکثر ۱۰۰۰ حرف باشد.";

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }

  let centerId: string;

  try {
    const center = await prisma.$transaction(async (tx) => {
      const created = await tx.gameCenter.create({
        data: {
          name,
          ownerName,
          phone,
          province,
          city,
          address,
          type,
          deviceCount,
          description: description || null,
          status: "PENDING",
          createdById: viewer.id,
        },
      });

      await tx.gameCenterMember.create({
        data: {
          gameCenterId: created.id,
          userId: viewer.id,
          role: "OWNER",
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
