
import Image from "next/image";
import styles from "./Logo.module.css";

export default function Logo({ size = 50 }: { size?: number }) {
  return (
    <span className={styles.logo}>
      <Image
        src="/brand/logo.png"
        alt=""
        width={size}
        height={size}
        priority
        className={styles.mark}
      />

      <span className={styles.name}>
        <span className={styles.gamer}>Gamer</span>
        <span className={styles.club}>Club</span>
      </span>
    </span>
  );
}
