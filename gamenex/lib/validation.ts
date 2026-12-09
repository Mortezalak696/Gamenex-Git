const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function toEnglishDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function normalizePhone(input: string): string | null {
  let v = toEnglishDigits(input).replace(/[\s\-()+]/g, "");
  if (v.startsWith("0098")) v = v.slice(4);
  else if (v.startsWith("98")) v = v.slice(2);
  if (v.startsWith("0")) v = v.slice(1);
  if (!/^9\d{9}$/.test(v)) return null;
  return `0${v}`;
}

export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

export function cleanName(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export function isValidName(value: string): boolean {
  return value.length >= 2 && value.length <= 50;
}

export function isStrongPassword(value: string): boolean {
  return (
    value.length >= 8 &&
    value.length <= 100 &&
    /[A-Za-z\u0600-\u06FF]/.test(value) &&
    /[0-9\u06F0-\u06F9]/.test(value)
  );
}

export function parseIdentifier(
  raw: string
): { kind: "email" | "phone"; value: string } | null {
  const text = raw.trim();
  if (text.includes("@")) {
    const email = normalizeEmail(text);
    return email ? { kind: "email", value: email } : null;
  }
  const phone = normalizePhone(text);
  return phone ? { kind: "phone", value: phone } : null;
}