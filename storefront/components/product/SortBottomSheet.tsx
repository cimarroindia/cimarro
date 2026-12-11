"use client";

import { collectionConfig } from "@/config/collections";
import type { ProductSort } from "@/types";
import { RadioGroup } from "@/components/ui/radio-group";
import { BottomSheet } from "@/components/shared/BottomSheet";

export interface SortBottomSheetProps {
  open: boolean;
  value: ProductSort;
  onChange: (sort: ProductSort) => void;
  onClose: () => void;
}

/**
 * Mobile sort selector bottom sheet with radio options.
 */
export function SortBottomSheet({
  open,
  value,
  onChange,
  onClose,
}: SortBottomSheetProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={collectionConfig.sortSheetTitle}
    >
      <RadioGroup
        name="collection-sort"
        options={collectionConfig.sortOptions}
        value={value}
        onChange={(next) => {
          onChange(next as ProductSort);
          onClose();
        }}
      />
    </BottomSheet>
  );
}
