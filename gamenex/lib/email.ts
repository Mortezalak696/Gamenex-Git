
import { Resend } from "resend";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
  locale: "fa" | "en"
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    throw new Error("Email service is not configured.");
  }

  const resend = new Resend(apiKey);
  const safeUrl = escapeHtml(resetUrl);

  const subject =
    locale === "fa"
      ? "بازیابی رمز عبور گیمر کلاب"
      : "Gamer Club password recovery";

  const html =
    locale === "fa"
      ? `
        <div dir="rtl" style="font-family:Arial,sans-serif;line-height:2">
          <h2>بازیابی رمز عبور گیمر کلاب</h2>
          <p>برای تعیین رمز عبور جدید روی لینک زیر کلیک کنید:</p>
          <p><a href="${safeUrl}">تغییر رمز عبور</a></p>
          <p>این لینک فقط ۳۰ دقیقه اعتبار دارد.</p>
          <p>اگر این درخواست را ثبت نکرده‌اید، این ایمیل را نادیده بگیرید.</p>
          <p>گیمر کلاب</p>
        </div>
      `
      : `
        <div style="font-family:Arial,sans-serif;line-height:2">
          <h2>Gamer Club password recovery</h2>
          <p>Click the link below to set a new password:</p>
          <p><a href="${safeUrl}">Reset password</a></p>
          <p>This link expires in 30 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
          <p>Gamer Club</p>
        </div>
      `;

  const text =
    locale === "fa"
      ? `برای تغییر رمز عبور گیمر کلاب از این لینک استفاده کنید:\n${resetUrl}\nاین لینک تا ۳۰ دقیقه اعتبار دارد.`
      : `Use this link to reset your Gamer Club password:\n${resetUrl}\nThis link expires in 30 minutes.`;

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error("Password recovery email could not be sent.");
  }
}
