import type { Locale } from "@/lib/prefs";

export const passwordResetDict = {
  fa: {
    forgot: {
      title: "فراموشی رمز عبور",
      subtitle: "ایمیل حساب کاربری خود را وارد کنید.",
      email: "آدرس ایمیل",
      submit: "ارسال لینک بازیابی",
      submitting: "در حال ارسال...",
      success:
        "اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی برای آن ارسال می‌شود. ایمیل خود را بررسی کنید.",
      backToLogin: "بازگشت به ورود",
    },
    reset: {
      title: "تعیین رمز عبور جدید",
      subtitle: "رمز عبور جدید خود را وارد کنید.",
      password: "رمز عبور جدید",
      confirm: "تکرار رمز عبور جدید",
      hint: "حداقل ۸ کاراکتر، شامل حرف و عدد",
      submit: "تغییر رمز عبور",
      submitting: "در حال تغییر رمز...",
      success: "رمز عبور با موفقیت تغییر کرد.",
      invalidToken: "این لینک نامعتبر یا منقضی شده است.",
      backToLogin: "ورود به حساب",
    },
    errors: {
      emailInvalid: "آدرس ایمیل معتبر نیست.",
      passwordWeak: "رمز عبور باید حداقل ۸ کاراکتر و شامل حرف و عدد باشد.",
      passwordMismatch: "تکرار رمز عبور با رمز عبور یکسان نیست.",
      generic: "خطایی رخ داد. دوباره تلاش کنید.",
    },
  },
  en: {
    forgot: {
      title: "Forgot password",
      subtitle: "Enter the email address associated with your account.",
      email: "Email address",
      submit: "Send recovery link",
      submitting: "Sending...",
      success:
        "If an account exists with this email, a recovery link will be sent. Please check your inbox.",
      backToLogin: "Back to login",
    },
    reset: {
      title: "Set a new password",
      subtitle: "Enter your new password.",
      password: "New password",
      confirm: "Confirm new password",
      hint: "At least 8 characters, including letters and numbers",
      submit: "Change password",
      submitting: "Changing password...",
      success: "Your password has been changed successfully.",
      invalidToken: "This link is invalid or has expired.",
      backToLogin: "Log in",
    },
    errors: {
      emailInvalid: "The email address is not valid.",
      passwordWeak: "Password must be at least 8 characters with letters and numbers.",
      passwordMismatch: "The passwords do not match.",
      generic: "Something went wrong. Please try again.",
    },
  },
} satisfies Record<Locale, object>;