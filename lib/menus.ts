export type MealType = "Lunch" | "Dinner";

export type DietaryCuisineFilter =
  | "All"
  | "All Veg"
  | "Pure Veg"
  | "Jain Friendly"
  | "North Indian"
  | "South Indian"
  | "Multi-Cuisine";

export interface PlateItems {
  starters: string;
  mains: string;
  breadsAndRice: string;
  desserts: string;
  liveCounters: string;
}

export interface VenueMenu {
  id: string;
  venueName: string;
  city: string;
  sublocation: string;
  meal: MealType;
  serviceHours: string;
  pricePerPlate: number;
  guestCapacity: number;
  dietaryTag: "All Veg" | "Pure Veg";
  secondaryTags: string[];
  isShortlisted: boolean;
  imageUrl: string | null;
  plateItems: PlateItems;
  footerNote: string;
  sourceType: "seeded" | "parsed";
}

export const CITY_OPTIONS = [
  "Jaipur, Rajasthan",
  "Udaipur, Rajasthan",
  "All cities",
] as const;

export const DIETARY_CUISINE_FILTERS: DietaryCuisineFilter[] = [
  "All",
  "All Veg",
  "Pure Veg",
  "Jain Friendly",
  "North Indian",
  "South Indian",
  "Multi-Cuisine",
];

export const INITIAL_MENUS: VenueMenu[] = [
  {
    id: "samode-palace",
    venueName: "Samode Palace",
    city: "Jaipur, Rajasthan",
    sublocation: "Jaipur · Heritage courtyard · Samode",
    meal: "Dinner",
    serviceHours: "7–11 pm",
    pricePerPlate: 2800,
    guestCapacity: 250,
    dietaryTag: "All Veg",
    secondaryTags: ["North Indian"],
    isShortlisted: true,
    imageUrl: "/images/menus/samode-palace.png",
    plateItems: {
      starters: "Paneer tikka · Dahi ke kebab · Corn chaat",
      mains: "Dal baati churma · Gatte ki sabzi",
      breadsAndRice: "Butter naan · Jeera rice",
      desserts: "Malpua with rabri · Mini ghewar",
      liveCounters: "Rajasthani chaat",
    },
    footerNote: "Welcome: Kesar thandai · Fresh lime soda",
    sourceType: "seeded",
  },
  {
    id: "jai-mahal-palace",
    venueName: "Jai Mahal Palace",
    city: "Jaipur, Rajasthan",
    sublocation: "Jaipur · Garden pavilion · Civil Lines",
    meal: "Lunch",
    serviceHours: "12–3 pm",
    pricePerPlate: 2600,
    guestCapacity: 300,
    dietaryTag: "Pure Veg",
    secondaryTags: ["Jain Friendly", "North Indian", "South Indian"],
    isShortlisted: false,
    imageUrl: "/images/menus/jai-mahal-palace.png",
    plateItems: {
      starters: "Hara bhara kebab · Dahi puri",
      mains: "Paneer lababdar · Dal tadka",
      breadsAndRice: "Tandoori roti · Vegetable pulao",
      desserts: "Gulab jamun · Kulfi",
      liveCounters: "Dosa station",
    },
    footerNote: "North Indian · South Indian",
    sourceType: "seeded",
  },
  {
    id: "leela-palace",
    venueName: "The Leela Palace",
    city: "Jaipur, Rajasthan",
    sublocation: "Jaipur · Grand ballroom · Kukas",
    meal: "Dinner",
    serviceHours: "7–11 pm",
    pricePerPlate: 3000,
    guestCapacity: 280,
    dietaryTag: "All Veg",
    secondaryTags: ["Multi-Cuisine"],
    isShortlisted: false,
    imageUrl: "/images/menus/leela-palace.png",
    plateItems: {
      starters: "Malai paneer tikka · Crispy lotus stem",
      mains: "Dal makhani · Thai green curry",
      breadsAndRice: "Garlic naan · Steamed rice",
      desserts: "Rasmalai · Chocolate mousse",
      liveCounters: "Pasta station · Chaat",
    },
    footerNote: "Sample dinner package",
    sourceType: "seeded",
  },
  {
    id: "royal-orchid-jaipur",
    venueName: "Royal Orchid Banquet",
    city: "Jaipur, Rajasthan",
    sublocation: "Jaipur · Tonk Road · Durgapura",
    meal: "Dinner",
    serviceHours: "7–11 pm",
    pricePerPlate: 1650,
    guestCapacity: 320,
    dietaryTag: "Pure Veg",
    secondaryTags: ["Jain Friendly", "North Indian"],
    isShortlisted: false,
    imageUrl: "/images/menus/jai-mahal-palace.png",
    plateItems: {
      starters: "Paneer tikka · Hara bhara kebab · Crispy corn",
      mains: "Dal makhani · Paneer lababdar · Mix veg",
      breadsAndRice: "Butter naan · Jeera rice",
      desserts: "Gulab jamun · Moong dal halwa",
      liveCounters: "Chaat counter",
    },
    footerNote: "Jain counter available on request",
    sourceType: "seeded",
  },
  {
    id: "udaivilas-courtyard",
    venueName: "Udaivilas Courtyard",
    city: "Udaipur, Rajasthan",
    sublocation: "Udaipur · Lakefront terrace · Pichola",
    meal: "Dinner",
    serviceHours: "7:30–11 pm",
    pricePerPlate: 3400,
    guestCapacity: 220,
    dietaryTag: "Pure Veg",
    secondaryTags: ["North Indian", "Multi-Cuisine"],
    isShortlisted: false,
    imageUrl: "/images/menus/samode-palace.png",
    plateItems: {
      starters: "Crispy corn · Dahi ke kebab · Bruschetta",
      mains: "Dum aloo · Malai kofta · Dal bukhara",
      breadsAndRice: "Assorted kulcha · Saffron pulao",
      desserts: "Jalebi with rabri · Tiramisu",
      liveCounters: "Jalebi & rabri counter",
    },
    footerNote: "Lakefront evening setup",
    sourceType: "seeded",
  },
];

export const SAMPLE_QUOTE_TEXT = `Samode Palace, Jaipur
Reception dinner · 7–11 pm
₹2,800 per plate
Starters: Paneer tikka, Dahi ke kebab, Corn chaat
Mains: Dal baati churma, Gatte ki sabzi
Breads: Butter naan; Rice: Jeera rice
Desserts: Malpua with rabri, Mini ghewar
Live: Rajasthani chaat`;

export interface ParsedQuoteDraft {
  venueName: string;
  city: string;
  pricePerPlate: string;
  meal: MealType;
  serviceHours: string;
  starters: string;
  mains: string;
  breadsAndRice: string;
  desserts: string;
  liveCounters: string;
}

export function parseVenueQuoteText(rawText: string): ParsedQuoteDraft {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = lines[0] ?? "Custom Banquet Venue";
  const [venueRaw, cityRaw] = firstLine.split(",").map((s) => s.trim());

  const priceMatch = rawText.match(/₹\s*([\d,]+)/i) ?? rawText.match(/(\d[\d,]{2,4})\s*(?:per\s*plate|\/\s*plate)/i);
  const pricePerPlate = priceMatch ? priceMatch[1].replace(/,/g, "") : "2200";

  const isLunch = /\blunch\b/i.test(rawText);
  const meal: MealType = isLunch ? "Lunch" : "Dinner";

  const hoursMatch = rawText.match(/(\d{1,2}(?::\d{2})?\s*[–-]\s*\d{1,2}(?::\d{2})?\s*(?:am|pm))/i);
  const serviceHours = hoursMatch ? hoursMatch[1] : isLunch ? "12–3 pm" : "7–11 pm";

  const findSection = (pattern: RegExp, fallback: string) => {
    const match = rawText.match(pattern);
    return match ? match[1].replace(/,/g, " · ").trim() : fallback;
  };

  return {
    venueName: venueRaw || "Custom Banquet Venue",
    city: cityRaw || "Jaipur",
    pricePerPlate,
    meal,
    serviceHours,
    starters: findSection(/Starters:\s*([^\n]+)/i, "Paneer tikka · Hara bhara kebab"),
    mains: findSection(/Mains:\s*([^\n]+)/i, "Dal makhani · Paneer lababdar"),
    breadsAndRice: findSection(
      /(?:Breads(?:\s*\/\s*Rice)?|Breads):\s*([^\n]+)/i,
      "Butter naan · Jeera rice"
    ),
    desserts: findSection(/Desserts:\s*([^\n]+)/i, "Gulab jamun · Kulfi"),
    liveCounters: findSection(/Live(?:\s*Counters?)?:\s*([^\n]+)/i, "Chaat counter"),
  };
}
