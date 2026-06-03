"use client";

import { useState } from "react";

type FormattedNumberInputProps = {
  name?: string;
  defaultValue?: number | string | null;
  placeholder?: string;
  allowDecimal?: boolean;
  required?: boolean;
  hideZero?: boolean;
  onValueChange?: (value: number) => void;
  className?: string;
};

function sanitizeNumber(value: string, allowDecimal: boolean) {
  const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "");

  if (!allowDecimal) {
    return cleaned.replace(/\D/g, "");
  }

  const parts = cleaned.split(".");
  const whole = parts[0] ?? "";
  const decimal = parts.slice(1).join("");

  if (cleaned.includes(".")) {
    return `${whole}.${decimal}`;
  }

  return whole;
}

function formatNumber(value: string) {
  if (!value) return "";

  const [wholePart, decimalPart] = value.split(".");

  const formattedWhole = wholePart
    ? Number(wholePart).toLocaleString("en-NG")
    : "";

  if (value.includes(".")) {
    return `${formattedWhole}.${decimalPart ?? ""}`;
  }

  return formattedWhole;
}

function getInitialRawValue(value: number | string | null | undefined) {
  if (value === null || value === undefined) return "";

  const stringValue = String(value);

  if (stringValue.trim() === "") return "";

  return stringValue.replace(/,/g, "");
}

export function FormattedNumberInput({
  name,
  defaultValue,
  placeholder = "0",
  allowDecimal = false,
  required = false,
  hideZero = true,
  onValueChange,
  className = "",
}: FormattedNumberInputProps) {
  const initialRawValue = getInitialRawValue(defaultValue);
  const [rawValue, setRawValue] = useState(initialRawValue);
  const [hasEdited, setHasEdited] = useState(false);

  const shouldHideInitialZero =
    hideZero && !hasEdited && Number(rawValue) === 0;

  const displayValue = shouldHideInitialZero ? "" : formatNumber(rawValue);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setHasEdited(true);

    const nextRawValue = sanitizeNumber(event.target.value, allowDecimal);

    setRawValue(nextRawValue);

    onValueChange?.(nextRawValue === "" ? 0 : Number(nextRawValue));
  }

  return (
    <>
      {name && <input type="hidden" name={name} value={rawValue} />}

      <input
        type="text"
        inputMode={allowDecimal ? "decimal" : "numeric"}
        value={displayValue}
        onChange={handleChange}
        required={required}
        placeholder={placeholder}
        className={`w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981] ${className}`}
      />
    </>
  );
}
