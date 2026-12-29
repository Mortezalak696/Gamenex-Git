
import Link from "next/link";
import { getAdminLocale } from "@/lib/admin-i18n";
import styles from "./admin.module.css";

type Props = {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  pages: number;
};

export default async function Pager({
  basePath,
  params,
  page,
  pages,
}: Props) {
  if (pages <= 1) return null;

  const locale = await getAdminLocale();
  const isEn = locale === "en";

  const href = (target: number) => {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }

    if (target > 1) query.set("page", String(target));

    const qs = query.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const numbers: number[] = [];

  for (
    let n = Math.max(1, page - 2);
    n <= Math.min(pages, page + 2);
    n += 1
  ) {
    numbers.push(n);
  }

  const fmt = new Intl.NumberFormat(isEn ? "en-US" : "fa-IR");

  return (
    <nav
      className={styles.pager}
      aria-label={isEn ? "Pagination" : "صفحه‌بندی"}
    >
      {page > 1 && (
        <Link href={href(page - 1)} className={styles.pagerLink}>
          {isEn ? "Previous" : "قبلی"}
        </Link>
      )}

      {numbers.map((n) => (
        <Link
          key={n}
          href={href(n)}
          className={`${styles.pagerLink} ${
            n === page ? styles.pagerCur : ""
          }`}
          aria-current={n === page ? "page" : undefined}
        >
          {fmt.format(n)}
        </Link>
      ))}

      {page < pages && (
        <Link href={href(page + 1)} className={styles.pagerLink}>
          {isEn ? "Next" : "بعدی"}
        </Link>
      )}
    </nav>
  );
}
