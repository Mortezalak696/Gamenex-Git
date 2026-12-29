
"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

export default function SubmitButton({
  children,
  className,
  pendingText,
}: {
  children: ReactNode;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  const [locale, setLocale] = useState<"fa" | "en">("fa");

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)gx-admin-locale=(fa|en)/);

    setLocale(match?.[1] === "en" ? "en" : "fa");
  }, []);

  const defaultPendingText =
    locale === "en" ? "Please wait..." : "لطفاً صبر کنید...";

  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingText ?? defaultPendingText : children}
    </button>
  );
}
