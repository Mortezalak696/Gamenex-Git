import styles from "./auth.module.css";

type FieldProps = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "tel";
  defaultValue?: string;
  error?: string;
  hint?: string;
  autoComplete?: string;
  ltr?: boolean;
};

export default function Field({
  name,
  label,
  type = "text",
  defaultValue,
  error,
  hint,
  autoComplete,
  ltr,
}: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        dir={ltr ? "ltr" : undefined}
        aria-invalid={error ? true : undefined}
        className={`${styles.input} ${error ? styles.inputError : ""}`}
      />
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}