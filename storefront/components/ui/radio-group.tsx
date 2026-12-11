"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  label?: string;
  options: readonly RadioOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Keyboard-navigable radio group using native radio inputs for arrow-key support.
 */
export function RadioGroup({
  name,
  label,
  options,
  value,
  onChange,
  disabled = false,
  className,
}: RadioGroupProps) {
  const groupId = React.useId();

  return (
    <fieldset
      disabled={disabled}
      aria-labelledby={label ? `${groupId}-legend` : undefined}
      className={cn("flex flex-col gap-1", className)}
    >
      {label && (
        <legend
          id={`${groupId}-legend`}
          className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-900"
        >
          {label}
        </legend>
      )}
      {options.map((opt) => {
        const isChecked = value === opt.value;
        const isDisabled = Boolean(disabled || opt.disabled);
        const inputId = `${groupId}-${opt.value}`;

        return (
          <label
            key={opt.value}
            htmlFor={inputId}
            className={cn(
              "inline-flex min-h-12 items-center gap-3 select-none cursor-pointer",
              isDisabled && "opacity-50 cursor-not-allowed"
            )}
          >
            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
              <input
                id={inputId}
                type="radio"
                name={name}
                value={opt.value}
                checked={isChecked}
                disabled={isDisabled}
                onChange={() => onChange(opt.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border border-gray-400 bg-white transition-colors",
                  "peer-hover:border-black peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-2",
                  isChecked && "border-black"
                )}
              >
                {isChecked && (
                  <span className="h-2.5 w-2.5 rounded-full bg-black" />
                )}
              </span>
            </span>
            <span className="text-sm text-black">{opt.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
