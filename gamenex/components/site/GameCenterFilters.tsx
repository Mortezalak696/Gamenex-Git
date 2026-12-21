
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import provinces from "@/lib/data/iran-provinces.json";
import cities from "@/lib/data/iran-cities.json";
import styles from "@/app/(site)/gamecenters/page.module.css";

type Option = {
  value: string;
  label: string;
};

type DropdownProps = {
  value: string;
  placeholder: string;
  searchPlaceholder: string;
  options: Option[];
  disabled?: boolean;
  onChange: (value: string) => void;
};

function SearchableDropdown({
  value,
  placeholder,
  searchPlaceholder,
  options,
  disabled = false,
  onChange,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("fa");

    if (!normalizedSearch) return options;

    return options.filter((option) =>
      option.label.toLocaleLowerCase("fa").includes(normalizedSearch)
    );
  }, [options, search]);

  const selectedLabel =
    options.find((option) => option.value === value)?.label;

  return (
    <div className={styles.dropdown} ref={wrapperRef}>
      <button
        type="button"
        className={`${styles.dropdownTrigger} ${open ? styles.dropdownOpen : ""}`}
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setOpen((current) => !current);
          setSearch("");
        }}
      >
        <span className={!selectedLabel ? styles.dropdownPlaceholder : ""}>
          {selectedLabel || placeholder}
        </span>
        <span className={styles.dropdownArrow}>{open ? "⌃" : "⌄"}</span>
      </button>

      {open && (
        <div className={styles.dropdownPanel}>
          <div className={styles.dropdownSearch}>
            <span>⌕</span>
            <input
              autoFocus
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
            />
          </div>

          <div className={styles.dropdownOptions} role="listbox">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  key={option.value}
                  className={`${styles.dropdownOption} ${
                    value === option.value ? styles.dropdownSelected : ""
                  }`}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span>{option.label}</span>
                  {value === option.value && (
                    <span className={styles.dropdownCheck}>✓</span>
                  )}
                </button>
              ))
            ) : (
              <p className={styles.dropdownEmpty}>موردی پیدا نشد</p>
            )}
          </div>

          <div className={styles.dropdownFooter}>
            {filteredOptions.length.toLocaleString("fa-IR")} مورد
          </div>
        </div>
      )}
    </div>
  );
}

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

  const provinceOptions = useMemo(
    () =>
      provinces
        .map((item) => ({
          value: item.name,
          label: item.name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label, "fa")),
    []
  );

  const provinceData = provinces.find((item) => item.name === province);

  const cityOptions = useMemo(() => {
    if (!provinceData) return [];

    const provinceRecords = cities.filter(
      (item) => item.province_id === provinceData.id
    );

    const originalNames = new Set(
      provinceRecords.map((item) => item.name.trim())
    );

    const cleanedNames = provinceRecords
      .map((item) => item.name.trim())
      .filter((name) => {
        const baseName = name.replace(/[۰-۹٠-٩0-9]+$/u, "").trim();

        if (baseName !== name && originalNames.has(baseName)) {
          return false;
        }

        return true;
      });

    return Array.from(new Set(cleanedNames))
      .sort((a, b) => a.localeCompare(b, "fa"))
      .map((name) => ({
        value: name,
        label: name,
      }));
  }, [provinceData]);

  return (
    <form action="/gamecenters" method="get" className={styles.filters}>
      <input
        type="search"
        name="q"
        defaultValue={query}
        placeholder="نام گیم‌نت یا عبارت موردنظر..."
        aria-label="جست‌وجو"
      />

      <input type="hidden" name="province" value={province} />
      <input type="hidden" name="city" value={city} />

      <SearchableDropdown
        value={province}
        placeholder="همه استان‌ها"
        searchPlaceholder="جست‌وجوی استان..."
        options={provinceOptions}
        onChange={(value) => {
          setProvince(value);
          setCity("");
        }}
      />

      <SearchableDropdown
        value={city}
        placeholder={
          province ? "همه شهرهای استان" : "ابتدا استان را انتخاب کنید"
        }
        searchPlaceholder="جست‌وجوی شهر..."
        options={cityOptions}
        disabled={!province}
        onChange={setCity}
      />

      <button type="submit">اعمال فیلتر</button>

      <a href="/gamecenters" className={styles.reset}>
        پاک کردن فیلترها
      </a>
    </form>
  );
}
