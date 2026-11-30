"use client";

import type { CSSProperties, ReactNode } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { colors, styles } from "./styles";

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
      {error ? (
        <div style={styles.error} role="alert">
          {error}
        </div>
      ) : null}
    </div>
  );
}

function InputFrame({
  icon,
  children,
  right,
}: {
  icon?: NavIconName;
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div style={{ position: "relative" }}>
      {icon ? (
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: colors.faint,
            display: "flex",
            pointerEvents: "none",
          }}
        >
          <NavIcon name={icon} size={16} />
        </span>
      ) : null}
      {children}
      {right ? (
        <span
          aria-hidden
          style={{
            position: "absolute",
            right: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: colors.faint,
            display: "flex",
            pointerEvents: "none",
          }}
        >
          {right}
        </span>
      ) : null}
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
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  type?: string;
  hint?: string;
  icon?: NavIconName;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <InputFrame icon={icon}>
        <input
          style={{
            ...styles.input,
            paddingLeft: icon ? 40 : 16,
            borderColor: error ? "rgba(248,113,113,0.6)" : colors.border,
          }}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </InputFrame>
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
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  error?: string;
  hint?: string;
  icon?: NavIconName;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <InputFrame icon={icon} right={<NavIcon name="chevron-down" size={15} />}>
        <select
          style={{
            ...styles.select,
            paddingLeft: icon ? 40 : 16,
            color: value ? colors.text : colors.faint,
            borderColor: error ? "rgba(248,113,113,0.6)" : colors.border,
          }}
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
      </InputFrame>
    </Field>
  );
}

export function OptionCard({
  title,
  description,
  selected,
  onPress,
  style,
  icon,
  meta,
}: {
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  style?: CSSProperties;
  icon?: NavIconName;
  meta?: string;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-pressed={selected}
      className="ob-option"
      style={{
        ...styles.option,
        ...(selected ? styles.optionSelected : {}),
        ...style,
      }}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          paddingRight: 22,
        }}
      >
        {icon ? (
          <span
            aria-hidden
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: selected
                ? "rgba(47,124,255,0.24)"
                : colors.surface,
              color: selected ? colors.accent : colors.faint,
            }}
          >
            <NavIcon name={icon} size={15} />
          </span>
        ) : null}
        <span style={{ minWidth: 0 }}>
          <span style={{ ...styles.optionTitle, display: "block" }}>{title}</span>
          {meta ? (
            <span
              style={{
                display: "block",
                fontSize: 9,
                fontWeight: 800,
                letterSpacing: 0.6,
                textTransform: "uppercase",
                color: colors.faint,
                marginTop: 2,
              }}
            >
              {meta}
            </span>
          ) : null}
        </span>
      </span>
      {description ? <div style={styles.optionDesc}>{description}</div> : null}
      {selected ? (
        <span
          aria-hidden
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 16,
            height: 16,
            borderRadius: 99,
            background: colors.primary,
            color: "#04101F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <NavIcon name="check" size={10} strokeWidth={3} />
        </span>
      ) : null}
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
      disabled={disabled}
      aria-pressed={selected}
      className="ob-chip"
      style={{
        ...styles.chip,
        ...(selected ? styles.chipSelected : {}),
        ...(disabled ? styles.disabled : {}),
      }}
    >
      {selected ? <NavIcon name="check" size={11} strokeWidth={3} /> : null}
      {label}
    </button>
  );
}

export function CountNote({ count, max }: { count: number; max: number }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div style={styles.count}>
        {count} of {max} picked
      </div>
      <div
        style={{
          display: "flex",
          gap: 4,
          marginTop: 6,
        }}
      >
        {Array.from({ length: max }, (_, index) => (
          <span
            key={index}
            style={{
              width: 14,
              height: 4,
              borderRadius: 99,
              background:
                index < count
                  ? "linear-gradient(90deg, #2F7CFF, #38BDF8)"
                  : colors.raised,
              transition: "background 160ms ease",
            }}
          />
        ))}
      </div>
    </div>
  );
}
