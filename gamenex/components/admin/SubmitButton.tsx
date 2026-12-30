
"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

type Locale = "fa" | "en";

function readLocale(): Locale {
  const match = document.cookie.match(/(?:^|;\s*)gx-admin-locale=(fa|en)/);
  return match?.[1] === "en" ? "en" : "fa";
}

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
  const [locale, setLocale] = useState<Locale>("fa");

  useEffect(() => {
    const syncLocale = () => setLocale(readLocale());

    syncLocale();
    window.addEventListener("gx-admin-locale-change", syncLocale);

    return () => {
      window.removeEventListener("gx-admin-locale-change", syncLocale);
    };
  }, []);

  const defaultPendingText =
    locale === "en" ? "Please wait..." : "لطفاً صبر کنید...";

  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingText ?? defaultPendingText : children}
    </button>
  );
}
