import { NextRequest, NextResponse } from "next/server";

interface GenerateHashtagsBody {
  coupleNames?: string;
  vibe?: string;
  city?: string;
  year?: string;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { configured: false, hashtags: null },
      { status: 200 }
    );
  }

  let body: GenerateHashtagsBody;
  try {
    body = (await request.json()) as GenerateHashtagsBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const coupleNames = body.coupleNames?.trim();
  if (!coupleNames) {
    return NextResponse.json(
      { error: "Couple names are required." },
      { status: 400 }
    );
  }

  const vibe = body.vibe?.trim() || "Royal";
  const city = body.city?.trim() || "";
  const year = body.year?.trim() || "";

  const prompt = [
    `Generate 7 creative, memorable wedding hashtags for "${coupleNames}".`,
    `Theme/Vibe: ${vibe}.`,
    city ? `City: ${city}.` : "",
    year ? `Year: ${year}.` : "",
    "Mix English and tasteful Hindi/Indian wedding wordplay if appropriate.",
    'Return ONLY a JSON object with a single key "hashtags" containing an array of 7 strings, each starting with "#".',
  ]
    .filter(Boolean)
    .join(" ");

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json({ configured: true, hashtags: null });
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json({ configured: true, hashtags: null });
    }

    const parsed = JSON.parse(rawText) as { hashtags?: unknown };
    if (!Array.isArray(parsed.hashtags)) {
      return NextResponse.json({ configured: true, hashtags: null });
    }

    const cleaned = parsed.hashtags
      .filter((t): t is string => typeof t === "string" && t.trim().length > 1)
      .map((t) => (t.trim().startsWith("#") ? t.trim() : `#${t.trim()}`))
      .slice(0, 7);

    return NextResponse.json({
      configured: true,
      hashtags: cleaned.length > 0 ? cleaned : null,
    });
  } catch {
    return NextResponse.json({ configured: true, hashtags: null });
  }
}
