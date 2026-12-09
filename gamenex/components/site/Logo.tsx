import { Gamepad2 } from "lucide-react";

export default function Logo({ size = 38 }: { size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
      <span
        style={{
          width: size,
          height: size,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
          background: "linear-gradient(135deg, var(--c-main), var(--c-deep))",
          color: "var(--on-main)",
        }}
      >
        <Gamepad2 size={Math.round(size * 0.58)} />
      </span>
      <span style={{ fontWeight: 800, fontSize: "1.2rem", letterSpacing: "0.02em" }}>
        GameNex
      </span>
    </span>
  );
}