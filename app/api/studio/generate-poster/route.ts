import { NextRequest, NextResponse } from "next/server";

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
    "Vertical 4:5 luxury Indian wedding invitation decorative border frame.",
    `Style: ${posterStyle} aesthetic with a ${vibe} mood.`,
    `Visual elements: ${styleDetails}.`,
    mode === "ceremony"
      ? `Thematic floral and architectural inspiration for a ${ceremonyName} celebration.`
      : "Thematic floral and architectural inspiration for a grand Indian wedding celebration.",
    customNotes ? `Additional visual details: ${customNotes}.` : "",
    "CRITICAL COMPOSITION: Leave a large, completely empty, smooth, bright warm-ivory blank space in the center of the arch.",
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
      return NextResponse.json({
        configured: true,
        imageDataUrl: `data:${contentType.split(";")[0]};base64,${base64}`,
        modelUsed: "Cloudflare Workers AI",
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

    return NextResponse.json({
      configured: true,
      imageDataUrl: toDataUrl(rawImage, payload.mimeType || "image/jpeg"),
      modelUsed: payload.modelUsed || "Cloudflare Workers AI",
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
