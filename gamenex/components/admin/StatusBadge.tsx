import type { Tone } from "@/lib/format";
import styles from "./admin.module.css";

const TONE_CLASS: Record<Tone, string> = {
  ok: styles.tone_ok,
  warn: styles.tone_warn,
  danger: styles.tone_danger,
  info: styles.tone_info,
  muted: styles.tone_muted,
};

export default function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: Tone;
}) {
  return <span className={`${styles.badge} ${TONE_CLASS[tone]}`}>{label}</span>;
}