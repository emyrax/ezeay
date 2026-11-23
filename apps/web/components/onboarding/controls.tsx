"use client";

import type { CSSProperties, ReactNode } from "react";
import { styles } from "./styles";

export function StepHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <div style={styles.eyebrow}>{eyebrow}</div>
      <h1 style={styles.title}>{title}</h1>
      <p style={styles.subtitle}>{subtitle}</p>
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      {children}
      {hint && !error ? <div style={styles.hint}>{hint}</div> : null}
      {error ? <div style={styles.error}>{error}</div> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  error,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  type?: string;
  hint?: string;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <input
        style={styles.input}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Choose one",
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  error?: string;
  hint?: string;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <select
        style={{ ...styles.select, color: value ? undefined : colorsFaint }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

const colorsFaint = "#64748B";

export function OptionCard({
  title,
  description,
  selected,
  onPress,
  style,
}: {
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      style={{ ...styles.option, ...(selected ? styles.optionSelected : {}), ...style }}
    >
      <div style={styles.optionTitle}>{title}</div>
      {description ? <div style={styles.optionDesc}>{description}</div> : null}
    </button>
  );
}

export function Chip({
  label,
  selected,
  onToggle,
  disabled,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!disabled) onToggle();
      }}
      style={{
        ...styles.chip,
        ...(selected ? styles.chipSelected : {}),
        ...(disabled ? styles.disabled : {}),
      }}
    >
      {label}
    </button>
  );
}

export function CountNote({ count, max }: { count: number; max: number }) {
  return <div style={styles.count}>{count}/{max} selected</div>;
}
