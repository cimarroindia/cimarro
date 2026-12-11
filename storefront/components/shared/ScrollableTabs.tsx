"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface ScrollableTabsProps {
  tabs: readonly TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Horizontal scrollable tabs with Framer Motion sliding active underline and arrow-key navigation.
 */
export function ScrollableTabs({
  tabs,
  activeId,
  onChange,
  ariaLabel = "Tabs",
  className,
}: ScrollableTabsProps) {
  const layoutGroupId = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const enabledIndices = tabs
      .map((t, i) => (t.disabled ? -1 : i))
      .filter((i) => i !== -1);
    if (enabledIndices.length === 0) {
      return;
    }

    const currentPos = enabledIndices.indexOf(index);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (event.key === "Home") {
      nextIndex = enabledIndices[0];
    } else if (event.key === "End") {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== null) {
      event.preventDefault();
      onChange(tabs[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full items-center gap-6 overflow-x-auto border-b border-gray-200 no-scrollbar",
        className
      )}
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            role="tab"
            type="button"
            disabled={tab.disabled}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "relative min-h-12 shrink-0 whitespace-nowrap py-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
              isActive ? "text-black" : "text-gray-600 hover:text-black",
              tab.disabled && "opacity-40 cursor-not-allowed"
            )}
          >
            {tab.label}
            {isActive && (
              <motion.span
                layoutId={`tab-underline-${layoutGroupId}`}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
