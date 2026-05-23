"use client";

import { useEffect, useState } from "react";

type CountUpNumberProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  currency?: boolean;
};

function formatNumber(value: number, currency?: boolean) {
  if (currency) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(value);
  }

  return new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function CountUpNumber({
  value,
  prefix = "",
  suffix = "",
  currency = false,
}: CountUpNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 600;
    const startTime = performance.now();

    function update(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setDisplayValue(value * easedProgress);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }, [value]);

  return (
    <span>
      {prefix}
      {formatNumber(displayValue, currency)}
      {suffix}
    </span>
  );
}
