import { Ceremony, INITIAL_CEREMONIES } from "@/lib/ceremonies";

export const STUDIO_VIBES = [
  "Traditional",
  "Royal",
  "Minimalist",
  "Floral",
  "Fun / Quirky",
] as const;

export type StudioVibe = (typeof STUDIO_VIBES)[number];

export const POSTER_STYLES = [
  "Royal Heritage",
  "Ivory Minimal",
  "Marigold Festive",
  "Floral Courtyard",
] as const;

export type PosterStyle = (typeof POSTER_STYLES)[number];

export const STUDIO_CEREMONIES = [
  "Haldi",
  "Mehendi",
  "Sangeet",
  "Muhurat / Pheras",
  "Reception",
] as const;

export type StudioCeremonyOption = (typeof STUDIO_CEREMONIES)[number];

export const DEFAULT_HASHTAGS = [
  "#AanyaWedsRohan",
  "#RohanKiAanya",
  "#AarohKiShaadi",
  "#RoyalAanyaRohan",
  "#SamodeVows2027",
  "#AanyaRohan2027",
  "#ForeverAaroh",
];

export function extractCoupleParts(coupleInput: string): {
  first: string;
  second: string;
  nickname: string;
  displayNames: string;
} {
  const nicknameMatch = coupleInput.match(/\(Nicknames?:\s*([^)]+)\)/i);
  const nickname = nicknameMatch ? nicknameMatch[1].trim() : "Aaroh";
  const cleaned = coupleInput.replace(/\(Nicknames?:[^)]*\)/i, "").trim();
  const parts = cleaned.split(/\s*[&+]\s*|\s+and\s+/i).filter(Boolean);
  const first = (parts[0] ?? "Aanya").replace(/[^a-zA-Z]/g, "") || "Aanya";
  const second = (parts[1] ?? "Rohan").replace(/[^a-zA-Z]/g, "") || "Rohan";
  const displayNames =
    parts.length >= 2 ? `${parts[0].trim()} & ${parts[1].trim()}` : cleaned || "Aanya & Rohan";

  return { first, second, nickname, displayNames };
}

export function generateHashtagSuggestions(
  coupleInput: string,
  vibe: StudioVibe
): string[] {
  const { first, second, nickname } = extractCoupleParts(coupleInput);
  const cleanNick = nickname.replace(/[^a-zA-Z0-9]/g, "") || `${first.slice(0, 3)}${second.slice(0, 3)}`;

  const vibeTagMap: Record<StudioVibe, string> = {
    Traditional: `#Shubh${first}${second}`,
    Royal: `#Royal${first}${second}`,
    Minimalist: `#${first}And${second}`,
    Floral: `#BloomsFor${cleanNick}`,
    "Fun / Quirky": `#${cleanNick}GotHitched`,
  };

  return [
    `#${first}Weds${second}`,
    `#${second}Ki${first}`,
    `#${cleanNick}KiShaadi`,
    vibeTagMap[vibe],
    "#SamodeVows2027",
    `#${first}${second}2027`,
    `#Forever${cleanNick}`,
  ];
}

export function getSelectedCeremonyDetails(
  ceremonyName: StudioCeremonyOption
): Ceremony | undefined {
  return INITIAL_CEREMONIES.find((c) => c.name === ceremonyName);
}

export function buildWhatsAppShareUrl(params: {
  displayNames: string;
  hashtag: string;
  muhuratLine: string;
  venueLine: string;
  mode: "ceremony" | "full";
  ceremonyName: StudioCeremonyOption;
}): string {
  const heading =
    params.mode === "ceremony"
      ? `You're invited to ${params.displayNames}'s ${params.ceremonyName}!`
      : `We're getting married! Join ${params.displayNames} as we celebrate our wedding!`;

  const message = [
    heading,
    `Muhurat: ${params.muhuratLine}`,
    `Venue: ${params.venueLine}`,
    `Official hashtag: ${params.hashtag}`,
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function downloadPosterAsPng(params: {
  displayNames: string;
  hashtag: string;
  subtitleLine: string;
  dateCityLine: string;
  muhuratTitle: string;
  muhuratDetails: string;
  style: PosterStyle;
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isLight = params.style === "Ivory Minimal";
  const outerBg = isLight ? "#f8f6f2" : "#59384f";
  const innerBg = isLight ? "#ffffff" : "#59384f";
  const gold = "#f5e2af";
  const textPrimary = isLight ? "#29232d" : "#ffffff";
  const textMuted = isLight ? "#746c76" : "#eee6ec";
  const accentText = isLight ? "#956718" : "#f5e2af";

  ctx.fillStyle = outerBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.fillStyle = innerBg;
  ctx.fillRect(72, 72, canvas.width - 144, canvas.height - 144);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(84, 84, canvas.width - 168, canvas.height - 168);

  ctx.textAlign = "center";

  ctx.fillStyle = accentText;
  ctx.font = "600 24px sans-serif";
  ctx.fillText("TOGETHER WITH THEIR FAMILIES", canvas.width / 2, 260);

  ctx.fillStyle = textPrimary;
  ctx.font = "700 84px Georgia, serif";
  ctx.fillText(params.displayNames, canvas.width / 2, 410);

  // Hashtag pill
  ctx.fillStyle = "#fcf2d9";
  const pillW = 420;
  const pillH = 68;
  const pillX = (canvas.width - pillW) / 2;
  const pillY = 480;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 999);
  ctx.fill();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#956718";
  ctx.font = "700 28px sans-serif";
  ctx.fillText(params.hashtag, canvas.width / 2, pillY + 44);

  ctx.fillStyle = textMuted;
  ctx.font = "500 30px sans-serif";
  ctx.fillText(params.subtitleLine, canvas.width / 2, 660);
  ctx.fillText(params.dateCityLine, canvas.width / 2, 716);

  // Muhurat box
  const boxW = 860;
  const boxH = 160;
  const boxX = (canvas.width - boxW) / 2;
  const boxY = 830;
  ctx.fillStyle = isLight ? "#fcf2d9" : "#42263a";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 20);
  ctx.fill();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accentText;
  ctx.font = "700 22px sans-serif";
  ctx.fillText(params.muhuratTitle.toUpperCase(), canvas.width / 2, boxY + 58);

  ctx.fillStyle = textPrimary;
  ctx.font = "700 28px sans-serif";
  ctx.fillText(params.muhuratDetails, canvas.width / 2, boxY + 112);

  const link = document.createElement("a");
  link.download = `${params.hashtag.replace(/^#/, "") || "wedding-invite"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
