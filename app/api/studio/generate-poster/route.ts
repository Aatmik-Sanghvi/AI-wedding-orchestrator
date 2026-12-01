import { NextRequest, NextResponse } from "next/server";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

const DAILY_POSTER_LIMIT = 2;

function getTodayIstDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

interface QuotaRecord {
  weddingId: string | null;
  assetId: string | null;
  prevPayload: Record<string, Json>;
  date: string;
  count: number;
}

async function readPosterQuota(todayIst: string): Promise<QuotaRecord | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: weddings } = await supabase
      .from("weddings")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);

    const weddingId = weddings?.[0]?.id ?? null;
    if (!weddingId) {
      return {
        weddingId: null,
        assetId: null,
        prevPayload: {},
        date: todayIst,
        count: 0,
      };
    }

    const { data: assets } = await supabase
      .from("creative_assets")
      .select("id, payload")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(1);

    const existing = assets?.[0];
    const prevPayload =
      existing?.payload &&
      typeof existing.payload === "object" &&
      !Array.isArray(existing.payload)
        ? (existing.payload as Record<string, Json>)
        : {};

    const rawQuota =
      prevPayload.posterQuota &&
      typeof prevPayload.posterQuota === "object" &&
      !Array.isArray(prevPayload.posterQuota)
        ? (prevPayload.posterQuota as Record<string, unknown>)
        : {};

    const savedDate = typeof rawQuota.date === "string" ? rawQuota.date : "";
    const savedCount = typeof rawQuota.count === "number" ? rawQuota.count : 0;

    return {
      weddingId,
      assetId: existing?.id ?? null,
      prevPayload,
      date: todayIst,
      count: savedDate === todayIst ? savedCount : 0,
    };
  } catch {
    return null;
  }
}

async function incrementPosterQuota(
  quota: QuotaRecord | null,
  todayIst: string
): Promise<{ quotaDate: string; quotaCount: number; remaining: number }> {
  const nextCount = (quota?.count ?? 0) + 1;
  const remaining = Math.max(0, DAILY_POSTER_LIMIT - nextCount);

  if (quota?.weddingId) {
    try {
      const supabase = await createClient();
      const nextPayload: Record<string, Json> = {
        ...quota.prevPayload,
        posterQuota: { date: todayIst, count: nextCount },
      };

      if (quota.assetId) {
        await supabase
          .from("creative_assets")
          .update({ payload: nextPayload })
          .eq("id", quota.assetId);
      } else {
        await supabase.from("creative_assets").insert({
          wedding_id: quota.weddingId,
          hashtag: "",
          payload: nextPayload,
        });
      }
    } catch {
      // Non-fatal: quota response still returned to client
    }
  }

  return { quotaDate: todayIst, quotaCount: nextCount, remaining };
}

interface GeneratePosterBody {
  coupleNames?: string;
  ceremonyName?: string;
  mode?: "ceremony" | "full";
  vibe?: string;
  posterStyle?: string;
  hashtag?: string;
  dateLine?: string;
  venueLine?: string;
  muhuratLine?: string;
  customNotes?: string;
}

function getWorkerConfig(): { url?: string; secret?: string } {
  const url =
    process.env.CLOUDFLARE_WORKER_URL || process.env.CF_WORKER_URL;
  const secret =
    process.env.CLOUDFLARE_WORKER_SECRET || process.env.CF_WORKER_SECRET;
  return { url: url?.trim(), secret: secret?.trim() };
}

function buildPosterPrompt(body: GeneratePosterBody): string {
  const mode = body.mode === "ceremony" ? "ceremony" : "full";
  const ceremonyName = body.ceremonyName?.trim() || "Wedding Celebration";
  const vibe = body.vibe?.trim() || "Royal";
  const posterStyle = body.posterStyle?.trim() || "Royal Heritage";
  const customNotes = body.customNotes?.trim();

  const stylePaletteMap: Record<string, string> = {
    "Royal Heritage":
      "ornate antique gold filigree arch, lush marigold and crimson rose garlands, sandstone palace motifs, warm cream parchment center",
    "Ivory Minimal":
      "soft warm ivory parchment background, delicate thin gold geometric border, subtle white jasmine and eucalyptus corner accents, wide open center",
    "Marigold Festive":
      "vibrant saffron marigold and yellow floral toran arch, warm sunlit courtyard glow, subtle brass bell accents, clean bright cream center",
    "Floral Courtyard":
      "pastel blush roses, jasmine blooms, bougainvillea arch frame, soft sunlit heritage courtyard, clean warm ivory center",
  };

  const styleDetails =
    stylePaletteMap[posterStyle] || stylePaletteMap["Royal Heritage"];

  const lines: string[] = [
    "Full-bleed flat digital 3:4 luxury Indian wedding invitation card design filling 100% of the image edge-to-edge.",
    "NO table, NO desk background, NO paper mockup edges, NO outer margin, NO drop shadow.",
    `Style: ${posterStyle} aesthetic with a ${vibe} mood.`,
    `Visual elements: ${styleDetails}.`,
    mode === "ceremony"
      ? `Thematic floral and architectural inspiration for a ${ceremonyName} celebration.`
      : "Thematic floral and architectural inspiration for a grand Indian wedding celebration.",
    customNotes ? `Additional visual details: ${customNotes}.` : "",
    "CRITICAL COMPOSITION: Keep the thin gold frame and floral garlands pushed strictly to the outer 10% edges so the arch opening is extra wide and tall.",
    "Leave a very wide, tall, completely empty, smooth, bright warm-ivory blank space in the center (at least 75% of the width and height completely clear).",
    "STRICTLY NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO TYPOGRAPHY, NO CALLIGRAPHY, NO WATERMARKS anywhere in the image.",
  ].filter(Boolean);

  return lines.join(" ");
}

function toDataUrl(base64OrDataUrl: string, fallbackMime = "image/png"): string {
  if (base64OrDataUrl.startsWith("data:") || base64OrDataUrl.startsWith("http")) {
    return base64OrDataUrl;
  }
  return `data:${fallbackMime};base64,${base64OrDataUrl}`;
}

export async function POST(request: NextRequest) {
  const { url: workerUrl, secret: workerSecret } = getWorkerConfig();

  if (!workerUrl || !workerSecret) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Cloudflare Worker is not configured yet. Add CLOUDFLARE_WORKER_URL and CLOUDFLARE_WORKER_SECRET to .env.local and restart the server.",
      },
      { status: 503 }
    );
  }

  let body: GeneratePosterBody;
  try {
    body = (await request.json()) as GeneratePosterBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.coupleNames?.trim()) {
    return NextResponse.json(
      { error: "Couple names are required before generating a poster." },
      { status: 400 }
    );
  }

  const todayIst = getTodayIstDate();
  const quota = await readPosterQuota(todayIst);
  if (quota && quota.count >= DAILY_POSTER_LIMIT) {
    return NextResponse.json(
      {
        configured: true,
        error: `Daily limit reached: you can generate up to ${DAILY_POSTER_LIMIT} posters per day.`,
        quotaDate: todayIst,
        quotaCount: quota.count,
        remaining: 0,
        limit: DAILY_POSTER_LIMIT,
      },
      { status: 429 }
    );
  }

  const prompt = buildPosterPrompt(body);

  try {
    const response = await fetch(workerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${workerSecret}`,
      },
      body: JSON.stringify({ prompt }),
    });

    const contentType = response.headers.get("content-type") || "";

    if (!response.ok) {
      let errorMessage = `Cloudflare Worker returned status ${response.status}.`;
      try {
        if (contentType.includes("application/json")) {
          const errJson = (await response.json()) as {
            error?: string;
            message?: string;
            details?: string;
          };
          const base = errJson.error || errJson.message || errorMessage;
          errorMessage = errJson.details ? `${base}: ${errJson.details}` : base;
        } else {
          const errText = await response.text();
          if (errText.trim()) errorMessage = errText.trim();
        }
      } catch {
        // Keep default errorMessage
      }
      return NextResponse.json(
        { configured: true, error: errorMessage },
        { status: response.status >= 400 && response.status < 600 ? response.status : 502 }
      );
    }

    // Worker returns raw image bytes (e.g. image/jpeg from worker.txt)
    if (contentType.startsWith("image/")) {
      const arrayBuf = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuf).toString("base64");
      const updatedQuota = await incrementPosterQuota(quota, todayIst);
      return NextResponse.json({
        configured: true,
        imageDataUrl: `data:${contentType.split(";")[0]};base64,${base64}`,
        modelUsed: "Cloudflare Workers AI",
        ...updatedQuota,
        limit: DAILY_POSTER_LIMIT,
      });
    }

    // Fallback if Worker returns JSON
    const payload = (await response.json()) as {
      imageDataUrl?: string;
      image?: string;
      url?: string;
      modelUsed?: string;
      mimeType?: string;
      result?: { image?: string };
      error?: string;
    };

    const rawImage =
      payload.imageDataUrl ||
      payload.image ||
      payload.result?.image ||
      payload.url;

    if (!rawImage) {
      return NextResponse.json(
        {
          configured: true,
          error:
            payload.error ||
            "Cloudflare Worker responded without an image.",
        },
        { status: 502 }
      );
    }

    const updatedQuota = await incrementPosterQuota(quota, todayIst);
    return NextResponse.json({
      configured: true,
      imageDataUrl: toDataUrl(rawImage, payload.mimeType || "image/jpeg"),
      modelUsed: payload.modelUsed || "Cloudflare Workers AI",
      ...updatedQuota,
      limit: DAILY_POSTER_LIMIT,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error:
          err instanceof Error
            ? err.message
            : "Failed to connect to Cloudflare Worker.",
      },
      { status: 502 }
    );
  }
}
