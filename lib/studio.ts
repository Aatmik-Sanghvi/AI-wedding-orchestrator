import { Ceremony } from "@/lib/ceremonies";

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

export type StudioCeremonyOption = string;

export function extractCoupleParts(coupleInput: string): {
  first: string;
  second: string;
  nickname: string;
  displayNames: string;
} {
  const nicknameMatch = coupleInput.match(/\(Nicknames?:\s*([^)]+)\)/i);
  const nickname = nicknameMatch ? nicknameMatch[1].trim() : "";
  const cleaned = coupleInput.replace(/\(Nicknames?:[^)]*\)/i, "").trim();
  if (!cleaned) {
    return { first: "", second: "", nickname, displayNames: "" };
  }

  const parts = cleaned.split(/\s*[&+]\s*|\s+and\s+/i).filter(Boolean);
  const first = (parts[0] ?? "").replace(/[^a-zA-Z]/g, "");
  const second = (parts[1] ?? "").replace(/[^a-zA-Z]/g, "");
  const displayNames =
    parts.length >= 2 ? `${parts[0].trim()} & ${parts[1].trim()}` : cleaned;

  return { first, second, nickname, displayNames };
}

export function generateHashtagSuggestions(
  coupleInput: string,
  vibe: StudioVibe,
  city = "",
  year = ""
): string[] {
  const { first, second, nickname } = extractCoupleParts(coupleInput);
  if (!first && !second) return [];

  const a = first || "Bride";
  const b = second || "Groom";
  const cleanNick =
    nickname.replace(/[^a-zA-Z0-9]/g, "") ||
    `${a.slice(0, 3)}${b.slice(0, 3)}`;
  const cleanCity = city.split(",")[0]?.replace(/[^a-zA-Z]/g, "") || "";
  const cleanYear = year.replace(/[^0-9]/g, "").slice(0, 4);

  const vibeTagMap: Record<StudioVibe, string> = {
    Traditional: `#Shubh${a}${b}`,
    Royal: `#Royal${a}${b}`,
    Minimalist: `#${a}And${b}`,
    Floral: `#BloomsFor${cleanNick}`,
    "Fun / Quirky": `#${cleanNick}GotHitched`,
  };

  const candidates = [
    `#${a}Weds${b}`,
    `#${b}Ki${a}`,
    `#${cleanNick}KiShaadi`,
    vibeTagMap[vibe],
    cleanCity ? `#${cleanCity}Vows${cleanYear}` : `#Forever${cleanNick}`,
    cleanYear ? `#${a}${b}${cleanYear}` : `#${a}${b}Forever`,
    `#Team${cleanNick}`,
  ];

  return Array.from(new Set(candidates)).slice(0, 7);
}

export function getSelectedCeremonyDetails(
  ceremonyName: string,
  ceremonies: Ceremony[]
): Ceremony | undefined {
  return ceremonies.find(
    (c) => c.name.toLowerCase() === ceremonyName.toLowerCase()
  );
}

export function buildWhatsAppShareUrl(params: {
  displayNames: string;
  hashtag: string;
  muhuratLine: string;
  venueLine: string;
  mode: "ceremony" | "full";
  ceremonyName: string;
}): string {
  const names = params.displayNames || "us";
  const heading =
    params.mode === "ceremony"
      ? `You're invited to ${names}'s ${params.ceremonyName}!`
      : `We're getting married! Join ${names} as we celebrate our wedding!`;

  const lines = [heading];
  if (params.muhuratLine) lines.push(`Timing: ${params.muhuratLine}`);
  if (params.venueLine) lines.push(`Venue: ${params.venueLine}`);
  if (params.hashtag) lines.push(`Official hashtag: ${params.hashtag}`);

  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function downloadDataUrlAsPng(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export interface PosterRenderParams {
  displayNames: string;
  hashtag: string;
  subtitleLine: string;
  dateCityLine: string;
  muhuratTitle: string;
  muhuratDetails: string;
  style: PosterStyle;
  backgroundImageUrl?: string | null;
}

export async function renderPosterToPngBlob(
  params: PosterRenderParams
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const hasBg = Boolean(params.backgroundImageUrl);
  const isLight = hasBg || params.style === "Ivory Minimal";
  const outerBg = isLight ? "#f8f6f2" : "#59384f";
  const innerBg = isLight ? "#ffffff" : "#59384f";
  const gold = "#f5e2af";
  const textPrimary = isLight ? "#29232d" : "#ffffff";
  const textMuted = isLight ? "#59384f" : "#eee6ec";
  const accentText = isLight ? "#956718" : "#f5e2af";

  if (params.backgroundImageUrl) {
    try {
      const bgImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Failed to load background"));
        img.src = params.backgroundImageUrl!;
      });

      const scale = Math.max(
        canvas.width / bgImg.width,
        canvas.height / bgImg.height
      );
      const drawW = bgImg.width * scale;
      const drawH = bgImg.height * scale;
      const drawX = (canvas.width - drawW) / 2;
      const drawY = (canvas.height - drawH) / 2;
      ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);

      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height * 0.52,
        80,
        canvas.width / 2,
        canvas.height * 0.52,
        440
      );
      grad.addColorStop(0, "rgba(250, 246, 238, 0.78)");
      grad.addColorStop(0.6, "rgba(250, 246, 238, 0.42)");
      grad.addColorStop(1, "rgba(250, 246, 238, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } catch {
      ctx.fillStyle = outerBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  } else {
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
  }

  ctx.textAlign = "center";

  ctx.fillStyle = accentText;
  ctx.font = "600 22px sans-serif";
  ctx.fillText("TOGETHER WITH THEIR FAMILIES", canvas.width / 2, 360);

  ctx.fillStyle = textPrimary;
  ctx.font = "700 68px Georgia, serif";
  ctx.fillText(params.displayNames || "Your Names", canvas.width / 2, 470);

  if (params.hashtag) {
    ctx.fillStyle = "#fcf2d9";
    const pillW = 360;
    const pillH = 58;
    const pillX = (canvas.width - pillW) / 2;
    const pillY = 530;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 999);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#956718";
    ctx.font = "700 24px sans-serif";
    ctx.fillText(params.hashtag, canvas.width / 2, pillY + 37);
  }

  ctx.fillStyle = textMuted;
  ctx.font = "500 26px sans-serif";
  ctx.fillText(params.subtitleLine, canvas.width / 2, 670);
  if (params.dateCityLine) {
    ctx.font = "500 22px sans-serif";
    ctx.fillText(params.dateCityLine, canvas.width / 2, 718);
  }

  if (params.muhuratDetails) {
    const boxW = 600;
    const boxH = 136;
    const boxX = (canvas.width - boxW) / 2;
    const boxY = 800;
    ctx.fillStyle = isLight ? "rgba(252, 242, 217, 0.92)" : "#42263a";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = accentText;
    ctx.font = "700 18px sans-serif";
    ctx.fillText(params.muhuratTitle.toUpperCase(), canvas.width / 2, boxY + 50);

    ctx.fillStyle = textPrimary;
    ctx.font = "700 23px sans-serif";
    ctx.fillText(params.muhuratDetails, canvas.width / 2, boxY + 98);
  }

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

export async function downloadPosterAsPng(params: PosterRenderParams) {
  const blob = await renderPosterToPngBlob(params);
  if (!blob) return;
  const cleanFile = params.hashtag.replace(/^#/, "") || "wedding-invite";
  const url = URL.createObjectURL(blob);
  downloadDataUrlAsPng(url, `${cleanFile}.png`);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
