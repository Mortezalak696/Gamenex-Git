
"use client";

import { useState } from "react";
import provinces from "@/lib/data/iran-provinces.json";
import cities from "@/lib/data/iran-cities.json";
import styles from "@/app/(site)/gamecenters/page.module.css";

type Props = {
  query: string;
  selectedProvince: string;
  selectedCity: string;
};

export default function GameCenterFilters({
  query,
  selectedProvince,
  selectedCity,
}: Props) {
  const [province, setProvince] = useState(selectedProvince);
  const [city, setCity] = useState(selectedCity);

  const selectedProvinceData = provinces.find(
    (item) => item.name === province
  );

  const provinceCities = selectedProvinceData
    ? cities
        .filter((item) => item.province_id === selectedProvinceData.id)
        .sort((a, b) => a.name.localeCompare(b.name, "fa"))
    : [];

  return (
    <form action="/gamecenters" method="get" className={styles.filters}>
      <input
        type="search"
        name="q"
        defaultValue={query}
        placeholder="نام گیم‌نت یا عبارت موردنظر..."
        aria-label="جست‌وجو"
      />

      <select
        name="province"
        value={province}
        aria-label="انتخاب استان"
        onChange={(event) => {
          setProvince(event.target.value);
          setCity("");
        }}
      >
        <option value="">همه استان‌ها</option>
        {provinces
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name, "fa"))
          .map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
      </select>

      <select
        name="city"
        value={city}
        aria-label="انتخاب شهر"
        disabled={!province}
        onChange={(event) => setCity(event.target.value)}
      >
        <option value="">
          {province ? "همه شهرهای استان" : "ابتدا استان را انتخاب کنید"}
        </option>
        {provinceCities.map((item) => (
          <option key={item.id} value={item.name}>
            {item.name}
          </option>
        ))}
      </select>

      <button type="submit">اعمال فیلتر</button>

      <a href="/gamecenters" className={styles.reset}>
        پاک کردن فیلترها
      </a>
    </form>
  );
}
