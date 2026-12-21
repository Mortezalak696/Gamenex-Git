
import provinces from "@/lib/data/iran-provinces.json";
import cities from "@/lib/data/iran-cities.json";

export const iranProvinces = [...provinces].sort((a, b) =>
  a.name.localeCompare(b.name, "fa")
);

export function getProvinceCities(provinceId: number) {
  const provinceCities = cities.filter(
    (city) => city.province_id === provinceId
  );

  const exactNames = new Set(
    provinceCities.map((city) => city.name.trim())
  );

  const filtered = provinceCities.filter((city) => {
    const baseName = city.name.trim().replace(/[0-9۰-۹٠-٩]+$/u, "");

    if (baseName === city.name.trim()) return true;

    const hasBaseRecord = provinceCities.some(
      (candidate) =>
        candidate.name.trim() === baseName &&
        candidate.county_id === city.county_id &&
        candidate.district_id === city.district_id
    );

    return !hasBaseRecord;
  });

  const unique = new Map<string, (typeof cities)[number]>();

  for (const city of filtered) {
    const name = city.name.trim();
    if (!unique.has(name)) unique.set(name, city);
  }

  return [...unique.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "fa")
  );
}
