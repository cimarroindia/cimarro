"use client";

import * as React from "react";
import { Heart, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { designSystemConfig } from "@/config/design-system";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import {
  SkeletonBanner,
  SkeletonCard,
  SkeletonText,
} from "@/components/ui/skeleton";
import { Toast } from "@/components/ui/toast";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { ColorSwatch } from "@/components/shared/ColorSwatch";
import { DiscountChip } from "@/components/shared/DiscountChip";
import { EmptyState } from "@/components/shared/EmptyState";
import { PriceBlock } from "@/components/shared/PriceBlock";
import { QuantityStepper } from "@/components/shared/QuantityStepper";
import { Rating } from "@/components/shared/Rating";
import { SearchBar } from "@/components/shared/SearchBar";
import { ScrollableTabs } from "@/components/shared/ScrollableTabs";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { SizeChip } from "@/components/shared/SizeChip";
import { Typography } from "@/components/shared/Typography";

const demoSizes = [
  { label: "S", outOfStock: false },
  { label: "M", outOfStock: false },
  { label: "L", outOfStock: true },
  { label: "XL", outOfStock: false },
] as const;

const demoColors = [
  { name: "Obsidian Black", hex: "#111111" },
  { name: "Warm Sand", hex: "#D8CBB8" },
  { name: "Terracotta", hex: "#E8552D" },
] as const;

/**
 * Interactive showcase of every Cimarro design token, primitive, and state.
 */
export function DesignSystemShowcase() {
  const [searchValue, setSearchValue] = React.useState("");
  const [inputValue, setInputValue] = React.useState("");
  const [fitValue, setFitValue] = React.useState("tailored");
  const [notifyChecked, setNotifyChecked] = React.useState(true);
  const [deliverySpeed, setDeliverySpeed] = React.useState("express");
  const [selectedSize, setSelectedSize] = React.useState("M");
  const [selectedColor, setSelectedColor] = React.useState("Obsidian Black");
  const [quantity, setQuantity] = React.useState(1);
  const [activeTab, setActiveTab] = React.useState<string>(
    designSystemConfig.tabs[0].id
  );
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);

  const activeTabData = designSystemConfig.tabs.find((t) => t.id === activeTab);

  return (
    <main className="min-h-screen bg-white text-black py-10 md:py-16">
      <div className="container flex flex-col gap-14">
        {/* Header */}
        <header className="border-b border-gray-200 pb-8">
          <Typography variant="caption" className="text-accent">
            {designSystemConfig.eyebrow}
          </Typography>
          <Typography variant="display" className="mt-2">
            {designSystemConfig.title}
          </Typography>
          <Typography variant="body" className="mt-3 max-w-2xl text-gray-600">
            {designSystemConfig.subtitle}
          </Typography>
        </header>

        {/* 1. Color Palette */}
        <section aria-labelledby="ds-colors" className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.colors.eyebrow}
            title={designSystemConfig.sections.colors.title}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {designSystemConfig.palette.map((swatch) => (
              <div
                key={swatch.token}
                className="flex flex-col overflow-hidden rounded-[2px] border border-gray-200"
              >
                <div
                  className={`flex h-20 items-end p-3 ${swatch.bgClass} ${swatch.textClass}`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {swatch.hex}
                  </span>
                </div>
                <div className="bg-white p-3">
                  <p className="text-sm font-semibold text-black">
                    {swatch.name}
                  </p>
                  <p className="text-xs text-gray-600">{swatch.token}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Typography Scale */}
        <section aria-labelledby="ds-type" className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.typography.eyebrow}
            title={designSystemConfig.sections.typography.title}
          />
          <div className="divide-y divide-gray-200 border border-gray-200 rounded-[2px]">
            {designSystemConfig.typeSamples.map((item) => (
              <div
                key={item.variant}
                className="flex flex-col gap-2 p-4 md:flex-row md:items-baseline md:justify-between"
              >
                <span className="w-52 shrink-0 text-xs font-medium text-gray-600">
                  {item.label}
                </span>
                <Typography variant={item.variant} className="flex-1">
                  {item.sample}
                </Typography>
              </div>
            ))}
          </div>
        </section>

        {/* 3. SectionHeader Pattern */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.sectionHeaders.eyebrow}
            title={designSystemConfig.sections.sectionHeaders.title}
          />
          <div className="border border-gray-200 p-6 rounded-[2px]">
            <SectionHeader
              eyebrow={designSystemConfig.sampleSectionHeader.eyebrow}
              title={designSystemConfig.sampleSectionHeader.title}
            />
          </div>
        </section>

        {/* 4. Buttons & IconButtons */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.buttons.eyebrow}
            title={designSystemConfig.sections.buttons.title}
          />
          <div className="flex flex-col gap-6 border border-gray-200 p-5 rounded-[2px]">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">{designSystemConfig.labels.primary}</Button>
              <Button variant="secondary">{designSystemConfig.labels.secondary}</Button>
              <Button variant="ghost">{designSystemConfig.labels.ghost}</Button>
              <Button variant="accent">{designSystemConfig.labels.accent}</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">{designSystemConfig.labels.primary}</Button>
              <Button size="md">{designSystemConfig.labels.primary}</Button>
              <Button size="lg">{designSystemConfig.labels.primary}</Button>
              <Button isLoading loadingText={designSystemConfig.labels.loading}>
                {designSystemConfig.labels.primary}
              </Button>
              <Button disabled>{designSystemConfig.labels.disabled}</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <IconButton variant="outline" aria-label="Wishlist">
                <Heart className="h-4 w-4" />
              </IconButton>
              <IconButton variant="solid" aria-label="Shopping bag">
                <ShoppingBag className="h-4 w-4" />
              </IconButton>
              <IconButton variant="ghost" aria-label="Filters">
                <SlidersHorizontal className="h-4 w-4" />
              </IconButton>
              <IconButton variant="outline" isLoading aria-label="Loading">
                <Heart className="h-4 w-4" />
              </IconButton>
              <IconButton variant="outline" disabled aria-label="Disabled">
                <Heart className="h-4 w-4" />
              </IconButton>
            </div>
          </div>
        </section>

        {/* 5. Badges, Prices & Ratings */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.badgesPrices.eyebrow}
            title={designSystemConfig.sections.badgesPrices.title}
          />
          <div className="grid gap-6 border border-gray-200 p-5 rounded-[2px] md:grid-cols-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="new">{designSystemConfig.labels.badgeNew}</Badge>
              <Badge variant="promo">{designSystemConfig.labels.badgePromo}</Badge>
              <Badge variant="bestseller">
                {designSystemConfig.labels.badgeBestseller}
              </Badge>
              <DiscountChip label={designSystemConfig.labels.discountText} />
            </div>
            <div className="flex items-center">
              <PriceBlock
                price={1699}
                mrp={3398}
                discountLabel={designSystemConfig.labels.discountText}
              />
            </div>
            <div className="flex items-center">
              <Rating value={4.6} count={128} />
            </div>
          </div>
        </section>

        {/* 6. Form Controls */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.forms.eyebrow}
            title={designSystemConfig.sections.forms.title}
          />
          <div className="grid gap-6 border border-gray-200 p-5 rounded-[2px] md:grid-cols-2">
            <SearchBar
              value={searchValue}
              onChange={setSearchValue}
              placeholder={designSystemConfig.labels.searchPlaceholder}
            />
            <SearchBar
              value="Linen"
              onChange={() => {}}
              isLoading
              placeholder={designSystemConfig.labels.searchPlaceholder}
            />
            <Input
              label={designSystemConfig.labels.inputLabel}
              placeholder={designSystemConfig.labels.inputPlaceholder}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <Input
              label={designSystemConfig.labels.inputLabel}
              placeholder={designSystemConfig.labels.inputPlaceholder}
              error={designSystemConfig.labels.inputError}
              defaultValue="A"
            />
            <Input
              label={designSystemConfig.labels.inputLabel}
              placeholder={designSystemConfig.labels.inputPlaceholder}
              disabled
            />
            <Select
              label={designSystemConfig.labels.selectLabel}
              options={designSystemConfig.labels.selectOptions}
              value={fitValue}
              onChange={(e) => setFitValue(e.target.value)}
            />
            <Checkbox
              label={designSystemConfig.labels.checkboxLabel}
              checked={notifyChecked}
              onChange={(e) => setNotifyChecked(e.target.checked)}
            />
            <RadioGroup
              name="ds-delivery"
              label={designSystemConfig.labels.radioLabel}
              options={designSystemConfig.labels.radioOptions}
              value={deliverySpeed}
              onChange={setDeliverySpeed}
            />
          </div>
        </section>

        {/* 7. Product Selectors */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.selectors.eyebrow}
            title={designSystemConfig.sections.selectors.title}
          />
          <div className="flex flex-col gap-6 border border-gray-200 p-5 rounded-[2px] md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {demoSizes.map((s) => (
                <SizeChip
                  key={s.label}
                  label={s.label}
                  selected={selectedSize === s.label}
                  outOfStock={s.outOfStock}
                  onSelect={() => setSelectedSize(s.label)}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              {demoColors.map((c) => (
                <ColorSwatch
                  key={c.name}
                  name={c.name}
                  hex={c.hex}
                  selected={selectedColor === c.name}
                  onSelect={() => setSelectedColor(c.name)}
                />
              ))}
            </div>
            <div className="flex items-center gap-4">
              <QuantityStepper value={quantity} onChange={setQuantity} />
              <QuantityStepper value={2} onChange={() => {}} isLoading />
            </div>
          </div>
        </section>

        {/* 8. Navigation & Disclosure */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.navigation.eyebrow}
            title={designSystemConfig.sections.navigation.title}
          />
          <div className="flex flex-col gap-6 border border-gray-200 p-5 rounded-[2px]">
            <Breadcrumb items={designSystemConfig.breadcrumbs} />
            <div>
              <ScrollableTabs
                tabs={designSystemConfig.tabs}
                activeId={activeTab}
                onChange={setActiveTab}
              />
              <div role="tabpanel" className="pt-4 text-sm text-gray-600">
                {activeTabData?.content}
              </div>
            </div>
            <Accordion
              items={designSystemConfig.accordionItems}
              defaultOpenId={designSystemConfig.accordionItems[0].id}
            />
          </div>
        </section>

        {/* 9. Overlays, Skeletons & Empty State */}
        <section className="flex flex-col gap-6">
          <SectionHeader
            eyebrow={designSystemConfig.sections.overlays.eyebrow}
            title={designSystemConfig.sections.overlays.title}
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setSheetOpen(true)}>
              {designSystemConfig.labels.openBottomSheet}
            </Button>
            <Button variant="primary" onClick={() => setToastOpen(true)}>
              {designSystemConfig.labels.triggerToast}
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <SkeletonCard />
            <div className="flex flex-col gap-4">
              <SkeletonBanner />
              <SkeletonText lines={3} />
            </div>
            <EmptyState
              icon={<ShoppingBag className="h-5 w-5" />}
              title={designSystemConfig.labels.emptyTitle}
              description={designSystemConfig.labels.emptyDescription}
              actionLabel={designSystemConfig.labels.emptyAction}
              onAction={() => setToastOpen(true)}
            />
          </div>
        </section>
      </div>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={designSystemConfig.labels.bottomSheetTitle}
        closeLabel={designSystemConfig.labels.closeLabel}
      >
        <p className="text-sm leading-relaxed text-gray-600">
          {designSystemConfig.labels.bottomSheetBody}
        </p>
        <div className="mt-5 flex justify-end">
          <Button onClick={() => setSheetOpen(false)} size="sm">
            {designSystemConfig.labels.closeLabel}
          </Button>
        </div>
      </BottomSheet>

      <Toast
        open={toastOpen}
        message={designSystemConfig.labels.toastMessage}
        variant="success"
        onClose={() => setToastOpen(false)}
        closeLabel={designSystemConfig.labels.closeLabel}
      />
    </main>
  );
}
