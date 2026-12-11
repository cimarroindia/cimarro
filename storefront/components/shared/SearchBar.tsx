"use client";

import * as React from "react";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder: string;
  clearLabel?: string;
  submitLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Accessible search input with clear button, loading indicator, and keyboard Escape-to-clear.
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  clearLabel = "Clear search",
  submitLabel = "Search",
  isLoading = false,
  disabled = false,
  className,
}: SearchBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(value);
  };

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative flex w-full items-center", className)}
    >
      <button
        type="submit"
        disabled={disabled}
        aria-label={submitLabel}
        className="absolute left-1 inline-flex h-10 w-10 items-center justify-center text-gray-700 hover:text-black disabled:opacity-45 cursor-pointer"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>

      <input
        ref={inputRef}
        type="search"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            handleClear();
          }
        }}
        className={cn(
          "min-h-12 w-full rounded-[2px] border border-gray-300 bg-white pl-11 pr-11 text-sm text-black placeholder:text-gray-600 transition-colors",
          "hover:border-gray-600 focus:border-black",
          "disabled:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed",
          "[&::-webkit-search-cancel-button]:hidden"
        )}
      />

      {isLoading ? (
        <span className="absolute right-3 flex items-center text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        </span>
      ) : (
        value.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={clearLabel}
            className="absolute right-1 inline-flex h-10 w-10 items-center justify-center text-gray-600 hover:text-black cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )
      )}
    </form>
  );
}
