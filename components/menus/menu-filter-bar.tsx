"use client";

import { ChevronDown } from "lucide-react";
import {
  CITY_OPTIONS,
  DIETARY_CUISINE_FILTERS,
  DietaryCuisineFilter,
  MealType,
} from "@/lib/menus";

interface MenuFilterBarProps {
  maxPrice: number;
  onMaxPriceChange: (price: number) => void;
  city: string;
  onCityChange: (city: string) => void;
  meal: "All meals" | MealType;
  onMealChange: (meal: "All meals" | MealType) => void;
  dietaryFilter: DietaryCuisineFilter;
  onDietaryFilterChange: (filter: DietaryCuisineFilter) => void;
  onReset: () => void;
  onOpenQuoteModal: () => void;
}

export function MenuFilterBar({
  maxPrice,
  onMaxPriceChange,
  city,
  onCityChange,
  meal,
  onMealChange,
  dietaryFilter,
  onDietaryFilterChange,
  onReset,
  onOpenQuoteModal,
}: MenuFilterBarProps) {
  return (
    <section
      aria-label="Budget, city, meal and cuisine filters"
      className="flex flex-col gap-5 rounded-[12px] bg-card p-5"
    >
      <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-4">
          <label
            htmlFor="max-plate-budget"
            className="text-[12px] font-medium text-muted-foreground"
          >
            Max price per plate
          </label>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex h-[38px] w-full shrink-0 items-center gap-1 rounded-[7px] border border-border-subtle bg-background px-3 sm:w-[136px]">
              <span className="text-[15px] font-semibold text-primary">₹</span>
              <input
                id="max-plate-budget"
                type="number"
                min={800}
                max={5000}
                step={100}
                value={maxPrice}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    onMaxPriceChange(Math.max(800, Math.min(5000, val)));
                  }
                }}
                className="w-full bg-transparent text-[15px] font-semibold text-primary tabular-nums focus:outline-none"
              />
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <input
                aria-label="Max price per plate slider"
                type="range"
                min={800}
                max={5000}
                step={100}
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(Number(e.target.value))}
                className="h-1 w-full cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums">
                <span>₹800</span>
                <span>₹5,000+</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-2">
          <label
            htmlFor="city-select"
            className="text-[12px] font-medium text-muted-foreground"
          >
            City
          </label>
          <div className="relative">
            <select
              id="city-select"
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
              className="h-[38px] w-full cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-background pr-8 pl-3 text-[13px] text-foreground focus:border-primary focus:outline-none"
            >
              {CITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-3">
          <span className="text-[12px] font-medium text-muted-foreground">
            Meal
          </span>
          <div
            role="group"
            aria-label="Meal filter"
            className="grid h-[38px] grid-cols-3 rounded-[8px] bg-background p-[3px]"
          >
            {(["All meals", "Lunch", "Dinner"] as const).map((opt) => {
              const active = meal === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onMealChange(opt)}
                  className={`cursor-pointer rounded-[6px] text-[12px] font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1 lg:col-span-3">
          <button
            type="button"
            onClick={onOpenQuoteModal}
            className="inline-flex h-[38px] w-full cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-card px-4 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary/50"
          >
            Upload Venue Quote
          </button>
          <span className="text-[11px] text-muted-foreground">
            PDF or paste text
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-[12px] font-medium text-muted-foreground">
            Dietary / Cuisine
          </span>
          {DIETARY_CUISINE_FILTERS.map((filter) => {
            const active = dietaryFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => onDietaryFilterChange(filter)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  active
                    ? "bg-secondary text-primary"
                    : "bg-background text-muted-foreground hover:text-primary"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer text-[12px] font-semibold text-primary transition-opacity hover:opacity-75"
        >
          Reset
        </button>
      </div>
    </section>
  );
}
