
import Image from "next/image";

export default function Logo({ size = 38 }: { size?: number }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.6rem",
        whiteSpace: "nowrap",
      }}
    >
      <Image
        src="/brand/logo.png"
        alt=""
        width={size}
        height={size}
        priority
        style={{
          width: size,
          height: size,
          objectFit: "contain",
        }}
      />

      <span
        style={{
          fontWeight: 800,
          fontSize: "1.2rem",
          letterSpacing: "0.02em",
        }}
      >
        Gamer Club
      </span>
    </span>
  );
}
