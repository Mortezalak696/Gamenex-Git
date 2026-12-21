
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import provinces from "@/lib/data/iran-provinces.json";
import cities from "@/lib/data/iran-cities.json";
import GameCenterFilters from "@/components/site/GameCenterFilters";
import styles from "./page.module.css";

type Props = {
  searchParams: Promise<{
    q?: string;
    province?: string;
    city?: string;
  }>;
};

export default async function GameCentersPage({ searchParams }: Props) {
  const params = await searchParams;

  const q = (params.q ?? "").trim().slice(0, 80);
  const requestedProvince = (params.province ?? "").trim();
  const requestedCity = (params.city ?? "").trim();

  const validProvince = provinces.find(
    (item) => item.name === requestedProvince
  );

  const validCity = validProvince
    ? cities.find(
        (item) =>
          item.name === requestedCity &&
          item.province_id === validProvince.id
      )
    : undefined;

  const province = validProvince?.name ?? "";
  const city = validCity?.name ?? "";

  const where = {
    adminReviewStatus: "APPROVED" as const,
    operationalStatus: "ACTIVE" as const,
    ...(province ? { province } : {}),
    ...(city ? { city } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { province: { contains: q, mode: "insensitive" as const } },
            { city: { contains: q, mode: "insensitive" as const } },
            { address: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [centers, total] = await Promise.all([
    prisma.gameCenter.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        name: true,
        publicId: true,
        province: true,
        city: true,
        address: true,
        type: true,
        deviceCount: true,
        description: true,
        logoUrl: true,
      },
    }),
    prisma.gameCenter.count({ where }),
  ]);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>GAME NEX MARKETPLACE</span>

          <h1>
            گیم‌نت مورد علاقه‌ات
            <span> را پیدا کن</span>
          </h1>

          <p>
            گیم‌نت‌های اطرافت را جست‌وجو کن، امکاناتشان را ببین و
            برای تجربه بازی بعدی آماده شو.
          </p>

          <form action="/gamecenters" method="get" className={styles.search}>
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="نام گیم‌نت، شهر یا آدرس..."
              aria-label="جست‌وجوی گیم‌نت"
            />
            <button type="submit">جست‌وجو</button>
          </form>
        </div>
      </section>

      <section className={styles.content}>
        <div className={styles.heading}>
          <div>
            <span className={styles.sectionLabel}>DISCOVER</span>
            <h2>گیم‌نت‌ها</h2>
            <p>گیم‌نت‌های تأییدشده و فعال در GameNex</p>
          </div>

          <span className={styles.resultCount}>
            {total.toLocaleString("fa-IR")} گیم‌نت
          </span>
        </div>

        <GameCenterFilters
          query={q}
          selectedProvince={province}
          selectedCity={city}
        />

        {centers.length > 0 ? (
          <div className={styles.grid}>
            {centers.map((center) => (
              <Link
                href={`/gamecenters/${center.publicId}`}
                className={styles.cardLink}
                key={center.id}
              >
                <article className={styles.card}>
                  <div className={styles.cover}>
                    {center.logoUrl ? (
                      <div
                        className={styles.logoImage}
                        style={{
                          backgroundImage: `url("${center.logoUrl}")`,
                        }}
                      />
                    ) : (
                      <div className={styles.logoPlaceholder}>
                        <span>GX</span>
                      </div>
                    )}

                    <span className={styles.activeBadge}>فعال</span>
                  </div>

                  <div className={styles.cardBody}>
                    <h3>{center.name}</h3>

                    <p className={styles.location}>
                      {center.province}، {center.city}
                    </p>

                    {center.description && (
                      <p className={styles.description}>
                        {center.description}
                      </p>
                    )}

                    <div className={styles.details}>
                      <span>{center.type}</span>
                      <span>
                        {center.deviceCount.toLocaleString("fa-IR")} دستگاه
                      </span>
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={styles.address}>
                        {center.address}
                      </span>
                      <span className={styles.publicId}>
                        {center.publicId}
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>⌕</div>
            <h3>گیم‌نتی پیدا نشد</h3>
            <p>
              با این جست‌وجو نتیجه‌ای پیدا نکردیم. فیلترها را تغییر بده
              یا دوباره جست‌وجو کن.
            </p>
            <Link href="/gamecenters">نمایش همه گیم‌نت‌ها</Link>
          </div>
        )}
      </section>
    </div>
  );
}
