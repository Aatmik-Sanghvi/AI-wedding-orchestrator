"use client";

import { useState } from "react";
import { MenuCard } from "@/components/menus/menu-card";
import { MenuFilterBar } from "@/components/menus/menu-filter-bar";
import { MenusPageHeader } from "@/components/menus/page-header";
import { QuoteParserModal } from "@/components/menus/quote-parser-modal";
import {
  DietaryCuisineFilter,
  INITIAL_MENUS,
  MealType,
  VenueMenu,
} from "@/lib/menus";

export default function MenusPage() {
  const [menus, setMenus] = useState<VenueMenu[]>(INITIAL_MENUS);
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [city, setCity] = useState<string>("Jaipur, Rajasthan");
  const [meal, setMeal] = useState<"All meals" | MealType>("All meals");
  const [dietaryFilter, setDietaryFilter] =
    useState<DietaryCuisineFilter>("All");
  const [tastingRequestedIds, setTastingRequestedIds] = useState<
    Record<string, boolean>
  >({});
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);

  const filteredMenus = menus.filter((menu) => {
    if (menu.pricePerPlate > maxPrice) return false;
    if (city !== "All cities" && menu.city !== city) return false;
    if (meal !== "All meals" && menu.meal !== meal) return false;
    if (dietaryFilter !== "All") {
      const matchesPrimary = menu.dietaryTag === dietaryFilter;
      const matchesSecondary = menu.secondaryTags.includes(dietaryFilter);
      if (!matchesPrimary && !matchesSecondary) return false;
    }
    return true;
  });

  function handleReset() {
    setMaxPrice(3000);
    setCity("Jaipur, Rajasthan");
    setMeal("All meals");
    setDietaryFilter("All");
  }

  function handleToggleTasting(id: string) {
    setTastingRequestedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleToggleShortlist(id: string) {
    setMenus((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, isShortlisted: !m.isShortlisted } : m
      )
    );
  }

  function handleSaveParsedMenu(newMenu: VenueMenu) {
    setMenus((prev) => [newMenu, ...prev]);
    if (newMenu.pricePerPlate > maxPrice) {
      setMaxPrice(Math.min(5000, newMenu.pricePerPlate));
    }
  }

  const cityShort = city === "All cities" ? "All cities" : city.split(",")[0];

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col gap-5">
      <MenusPageHeader />

      <MenuFilterBar
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        city={city}
        onCityChange={setCity}
        meal={meal}
        onMealChange={setMeal}
        dietaryFilter={dietaryFilter}
        onDietaryFilterChange={setDietaryFilter}
        onReset={handleReset}
        onOpenQuoteModal={() => setQuoteModalOpen(true)}
      />

      <div className="flex flex-wrap items-end justify-between gap-2 pt-1">
        <div>
          <h2 className="font-heading text-[24px] font-normal leading-snug text-foreground">
            Menus for your celebration
          </h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground tabular-nums">
            {filteredMenus.length}{" "}
            {filteredMenus.length === 1 ? "menu" : "menus"} · {cityShort} ·{" "}
            {meal} · Up to ₹{maxPrice.toLocaleString("en-IN")} / plate
          </p>
        </div>
        <p className="text-[12px] font-medium text-primary">
          Compare exact inclusions below
        </p>
      </div>

      {filteredMenus.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[12px] border border-border-subtle bg-card p-6 sm:max-w-lg">
          <p className="text-[12px] font-semibold text-primary tabular-nums">
            {cityShort} · {meal} · Max ₹{maxPrice.toLocaleString("en-IN")} /
            plate
          </p>
          <h3 className="font-heading text-[22px] font-normal text-foreground">
            No menus under ₹{maxPrice.toLocaleString("en-IN")}/plate
          </h3>
          <p className="text-[13px] text-muted-foreground">
            Try increasing your budget, resetting filters, or uploading a custom
            venue quote.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer rounded-[8px] bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Reset filters
            </button>
            <button
              type="button"
              onClick={() => setQuoteModalOpen(true)}
              className="cursor-pointer rounded-[8px] border border-border-subtle bg-card px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-background"
            >
              Upload Venue Quote
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMenus.map((menu) => (
            <MenuCard
              key={menu.id}
              menu={menu}
              isTastingRequested={Boolean(tastingRequestedIds[menu.id])}
              onToggleTasting={handleToggleTasting}
              onToggleShortlist={handleToggleShortlist}
            />
          ))}
        </div>
      )}

      <p className="pt-1 text-[11px] text-muted-foreground">
        Illustrative menu packages &amp; meal timings. Confirm inclusions, Jain
        preparation, taxes and service hours with each venue.
      </p>

      <QuoteParserModal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        onSaveMenu={handleSaveParsedMenu}
      />
    </div>
  );
}
