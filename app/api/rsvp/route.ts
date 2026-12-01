import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";

interface RsvpRequestBody {
  token?: unknown;
  rsvpStatus?: unknown;
  declineReason?: unknown;
}

export async function POST(request: NextRequest) {
  let body: RsvpRequestBody;
  try {
    body = (await request.json()) as RsvpRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const rsvpStatus = body.rsvpStatus;
  const declineReason =
    typeof body.declineReason === "string" ? body.declineReason.trim() : "";

  if (!token) {
    return NextResponse.json(
      { error: "RSVP token is required." },
      { status: 400 }
    );
  }

  if (rsvpStatus !== "Yes" && rsvpStatus !== "No") {
    return NextResponse.json(
      { error: "RSVP status must be 'Yes' or 'No'." },
      { status: 400 }
    );
  }

  try {
    const supabase = createAdminClient();
    const updatedAt = new Date().toISOString();

    const { data, error } = await supabase
      .from("guests")
      .update({
        rsvp_status: rsvpStatus,
        rsvp_updated_at: updatedAt,
      })
      .eq("rsvp_token", token)
      .select("id, wedding_id, rsvp_status, rsvp_updated_at")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: `Failed to save RSVP: ${error.message}` },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Invitation link not found." },
        { status: 404 }
      );
    }

    const { data: assets } = await supabase
      .from("creative_assets")
      .select("id, payload")
      .eq("wedding_id", data.wedding_id)
      .order("created_at", { ascending: false })
      .limit(1);

    const existingAsset = assets?.[0];
    const prevPayload =
      existingAsset?.payload && typeof existingAsset.payload === "object"
        ? (existingAsset.payload as Record<string, Json>)
        : {};
    const prevReasons =
      prevPayload.declineReasons &&
      typeof prevPayload.declineReasons === "object" &&
      !Array.isArray(prevPayload.declineReasons)
        ? { ...(prevPayload.declineReasons as Record<string, Json>) }
        : {};

    if (rsvpStatus === "No" && declineReason) {
      prevReasons[data.id] = declineReason;
    } else {
      delete prevReasons[data.id];
    }

    const nextPayload: Record<string, Json> = {
      ...prevPayload,
      declineReasons: prevReasons,
    };

    if (existingAsset) {
      await supabase
        .from("creative_assets")
        .update({ payload: nextPayload })
        .eq("id", existingAsset.id);
    } else if (rsvpStatus === "No" && declineReason) {
      await supabase.from("creative_assets").insert({
        wedding_id: data.wedding_id,
        hashtag: "",
        payload: nextPayload,
      });
    }

    return NextResponse.json({
      ok: true,
      rsvpStatus: data.rsvp_status,
      rsvpUpdatedAt: data.rsvp_updated_at,
      declineReason: rsvpStatus === "No" && declineReason ? declineReason : null,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not process RSVP.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
