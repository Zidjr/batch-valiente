"use client";

import React from "react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

interface QuantityStepperProps {
  id: string;
  value: number;
  min?: number;
  max?: number;
  required?: boolean;
  onChange: (next: number) => void;
}

export function QuantityStepper({
  id,
  value,
  min = 1,
  max = 9999,
  required = false,
  onChange,
}: QuantityStepperProps) {
  const { locale } = useLocale();

  function decrement() {
    onChange(Math.max(min, value - 1));
  }

  function increment() {
    onChange(Math.min(max, value + 1));
  }

  return (
    <div
      dir="ltr"
      className="flex items-stretch w-full border border-valiente-signal bg-valiente-canvas"
    >
      <button
        type="button"
        data-testid={`${id}-dec`}
        aria-label={pickText(COPY.stepper.decrease, locale)}
        disabled={value <= min}
        onClick={decrement}
        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border-e border-valiente-signal bg-valiente-canvas text-valiente-signal text-lg leading-none cursor-pointer disabled:opacity-40 shrink-0"
      >
        −
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        required={required}
        value={value}
        onChange={(e) => {
          const parsed = Number.parseInt(e.target.value, 10);
          if (Number.isNaN(parsed)) {
            onChange(min);
          } else {
            onChange(Math.max(min, Math.min(max, parsed)));
          }
        }}
        className="w-full min-w-0 min-h-[44px] px-2 text-center bg-valiente-canvas text-valiente-signal text-base md:text-sm border-0 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        data-testid={`${id}-inc`}
        aria-label={pickText(COPY.stepper.increase, locale)}
        disabled={value >= max}
        onClick={increment}
        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border-s border-valiente-signal bg-valiente-canvas text-valiente-signal text-lg leading-none cursor-pointer disabled:opacity-40 shrink-0"
      >
        +
      </button>
    </div>
  );
}
