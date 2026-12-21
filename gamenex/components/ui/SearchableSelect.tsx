
"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./SearchableSelect.module.css";

type Option = {
  label: string;
  value: string;
};

type Props = {
  name: string;
  value: string;
  options: Option[];
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function SearchableSelect({
  name,
  value,
  options,
  placeholder,
  searchPlaceholder = "جست‌وجو...",
  emptyText = "موردی پیدا نشد",
  disabled = false,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((option) => option.value === value);

  const filteredOptions = options.filter((option) =>
    option.label.toLocaleLowerCase("fa").includes(search.trim().toLocaleLowerCase("fa"))
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function selectOption(optionValue: string) {
    onChange(optionValue);
    setOpen(false);
    setSearch("");
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <input type="hidden" name={name} value={value} />

      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
      >
        <span className={selected ? styles.selected : styles.placeholder}>
          {selected?.label ?? placeholder}
        </span>
        <span className={`${styles.arrow} ${open ? styles.arrowOpen : ""}`}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m7 10 5 5 5-5" />
          </svg>
        </span>
      </button>

      {open && !disabled && (
        <div className={styles.dropdown}>
          <div className={styles.searchBox}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>

            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
            />

            {search && (
              <button
                type="button"
                className={styles.clearSearch}
                onClick={() => setSearch("")}
                aria-label="پاک کردن جست‌وجو"
              >
                ×
              </button>
            )}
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
                    value === option.value ? styles.optionSelected : ""
                  }`}
                  onClick={() => selectOption(option.value)}
                >
                  <span>{option.label}</span>
                  {value === option.value && (
                    <span className={styles.check}>✓</span>
                  )}
                </button>
              ))
            ) : (
              <div className={styles.empty}>{emptyText}</div>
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
