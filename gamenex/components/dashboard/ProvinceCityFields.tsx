
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import provinces from "@/lib/data/iran-provinces.json";
import cities from "@/lib/data/iran-cities.json";
import styles from "./ProvinceCityFields.module.css";

type Option = {
  value: string;
  label: string;
};

type DropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  searchPlaceholder: string;
  options: Option[];
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
};

function SearchableDropdown({
  id,
  value,
  placeholder,
  searchPlaceholder,
  options,
  disabled = false,
  error,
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

  const selectedLabel = options.find(
    (option) => option.value === value
  )?.label;

  return (
    <div className={styles.dropdown} ref={wrapperRef}>
      <button
        id={id}
        type="button"
        className={`${styles.trigger} ${open ? styles.open : ""} ${
          error ? styles.invalid : ""
        }`}
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setOpen((current) => !current);
          setSearch("");
        }}
      >
        <span className={!selectedLabel ? styles.placeholder : ""}>
          {selectedLabel || placeholder}
        </span>
        <span className={styles.arrow}>{open ? "⌃" : "⌄"}</span>
      </button>

      {open && (
        <div className={styles.panel}>
          <div className={styles.search}>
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

          <div className={styles.options} role="listbox">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  key={option.value}
                  className={`${styles.option} ${
                    value === option.value ? styles.selected : ""
                  }`}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span>{option.label}</span>
                  {value === option.value && (
                    <span className={styles.check}>✓</span>
                  )}
                </button>
              ))
            ) : (
              <p className={styles.empty}>موردی پیدا نشد</p>
            )}
          </div>

          <div className={styles.footer}>
            {filteredOptions.length.toLocaleString("fa-IR")} مورد
          </div>
        </div>
      )}
    </div>
  );
}

type Props = {
  defaultProvince?: string;
  defaultCity?: string;
  provinceError?: string;
  cityError?: string;
};

export default function ProvinceCityFields({
  defaultProvince = "",
  defaultCity = "",
  provinceError,
  cityError,
}: Props) {
  const [province, setProvince] = useState(defaultProvince);
  const [city, setCity] = useState(defaultCity);

  useEffect(() => {
    setProvince(defaultProvince);
    setCity(defaultCity);
  }, [defaultProvince, defaultCity]);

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
        return !(baseName !== name && originalNames.has(baseName));
      });

    return Array.from(new Set(cleanedNames))
      .sort((a, b) => a.localeCompare(b, "fa"))
      .map((name) => ({
        value: name,
        label: name,
      }));
  }, [provinceData]);

  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <label htmlFor="province-select" className={styles.label}>
          استان
        </label>

        <SearchableDropdown
          id="province-select"
          value={province}
          placeholder="انتخاب استان"
          searchPlaceholder="جست‌وجوی استان..."
          options={provinceOptions}
          error={provinceError}
          onChange={(value) => {
            setProvince(value);
            setCity("");
          }}
        />

        <input type="hidden" name="province" value={province} />

        {provinceError && (
          <span className={styles.error} role="alert">
            {provinceError}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="city-select" className={styles.label}>
          شهر
        </label>

        <SearchableDropdown
          id="city-select"
          value={city}
          placeholder={
            province ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"
          }
          searchPlaceholder="جست‌وجوی شهر..."
          options={cityOptions}
          disabled={!province}
          error={cityError}
          onChange={setCity}
        />

        <input type="hidden" name="city" value={city} />

        {cityError && (
          <span className={styles.error} role="alert">
            {cityError}
          </span>
        )}
      </div>
    </div>
  );
}
