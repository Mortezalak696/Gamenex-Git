
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getViewer } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { auditLabel } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ROWS = 50_000;

function safeText(value: string): string {
  return /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
}

function formatJalaliDateTime(value: Date): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tehran",
  }).format(value);
}

export async function GET() {
  const viewer = await getViewer();

  if (!viewer) {
    return NextResponse.json(
      { error: "برای دریافت فایل باید وارد حساب شوید." },
      { status: 401 }
    );
  }

  if (
    viewer.accountType !== "ADMIN" ||
    !viewer.permissions.includes("audit.view")
  ) {
    return NextResponse.json(
      { error: "اجازه دریافت این گزارش را ندارید." },
      { status: 403 }
    );
  }

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: MAX_ROWS,
    include: {
      actor: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      gameCenter: {
        select: {
          name: true,
        },
      },
    },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Gamer Club";
  workbook.created = new Date();
  workbook.subject = "گزارش فعالیت‌های سامانه";

  const sheet = workbook.addWorksheet("گزارش فعالیت‌ها", {
    views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }],
  });

  sheet.columns = [
    { header: "زمان", key: "createdAt", width: 23 },
    { header: "انجام‌دهنده", key: "actor", width: 25 },
    { header: "رخداد", key: "action", width: 28 },
    { header: "گیم‌نت یا موضوع", key: "entity", width: 30 },
    { header: "IP", key: "ip", width: 20 },
    { header: "جزئیات", key: "meta", width: 55 },
  ];

  const header = sheet.getRow(1);
  header.height = 28;
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF416D9B" },
  };
  header.alignment = { vertical: "middle", horizontal: "center" };

  for (const log of logs) {
    const actor = log.actor
      ? `${log.actor.firstName} ${log.actor.lastName}`
      : "سیستم";

    const details = log.meta
      ? JSON.stringify(log.meta)
      : "";

    sheet.addRow({
      createdAt: formatJalaliDateTime(log.createdAt),
      actor: safeText(actor),
      action: safeText(auditLabel(log.action)),
      entity: safeText(log.gameCenter?.name ?? log.entity ?? "—"),
      ip: safeText(log.ip ?? "—"),
      meta: safeText(details),
    });
  }

  sheet.getColumn("createdAt").alignment = {
    horizontal: "center",
    vertical: "middle",
  };

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      row.alignment = { vertical: "middle" };
      row.eachCell((cell) => {
        cell.border = {
          bottom: {
            style: "hair",
            color: { argb: "FFD5E0EC" },
          },
        };
      });
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();

  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="gamer-club-audit.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
