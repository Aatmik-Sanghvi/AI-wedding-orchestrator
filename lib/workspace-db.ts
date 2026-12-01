"use client";

import { Ceremony, EMPTY_WEDDING, WeddingProfile } from "@/lib/ceremonies";
import { Guest, GuestSide } from "@/lib/guests";
import { PosterStyle, StudioVibe } from "@/lib/studio";
import { createClient } from "@/lib/supabase/client";
import type { Json } from "@/lib/supabase/database.types";

export interface StudioSavedState {
  coupleNamesInput: string;
  selectedCeremony: string;
  selectedVibe: StudioVibe;
  hashtags: string[];
  activeHashtag: string;
  posterStyle: PosterStyle;
  posterMode: "ceremony" | "full";
  customNotes: string;
  generatedPosterUrl: string | null;
  generatedModelUsed: string | null;
  posterQuotaDate: string;
  posterQuotaCount: number;
}

export const EMPTY_STUDIO_STATE: StudioSavedState = {
  coupleNamesInput: "",
  selectedCeremony: "Sangeet",
  selectedVibe: "Royal",
  hashtags: [],
  activeHashtag: "",
  posterStyle: "Royal Heritage",
  posterMode: "full",
  customNotes: "",
  generatedPosterUrl: null,
  generatedModelUsed: null,
  posterQuotaDate: "",
  posterQuotaCount: 0,
};

export interface LoadedWorkspace {
  userId: string;
  weddingId: string | null;
  wedding: WeddingProfile;
  ceremonies: Ceremony[];
  studio: StudioSavedState;
  guests: Guest[];
  guestSide: GuestSide | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export async function loadWorkspaceFromDb(): Promise<LoadedWorkspace | null> {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw new Error(authError.message);
  }
  if (!user) return null;

  const { data: weddingsRows, error: weddingErr } = await supabase
    .from("weddings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);

  if (weddingErr) {
    throw new Error(`Failed to load wedding: ${weddingErr.message}`);
  }

  if (!weddingsRows || weddingsRows.length === 0) {
    return {
      userId: user.id,
      weddingId: null,
      wedding: EMPTY_WEDDING,
      ceremonies: [],
      studio: EMPTY_STUDIO_STATE,
      guests: [],
      guestSide: null,
    };
  }

  const w = weddingsRows[0];

  const [ceremoniesRes, assetsRes, guestsRes] = await Promise.all([
    supabase
      .from("ceremonies")
      .select("*")
      .eq("wedding_id", w.id)
      .order("ceremony_date", { ascending: true })
      .order("start_time", { ascending: true }),
    supabase
      .from("creative_assets")
      .select("*")
      .eq("wedding_id", w.id)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("guests")
      .select("*")
      .eq("wedding_id", w.id)
      .order("created_at", { ascending: false }),
  ]);

  if (ceremoniesRes.error) {
    throw new Error(`Failed to load ceremonies: ${ceremoniesRes.error.message}`);
  }

  const ceremonies: Ceremony[] = (ceremoniesRes.data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    date: c.ceremony_date,
    startTime: c.start_time,
    endTime: c.end_time,
    venueName: c.venue_name,
    venueAddress: c.venue_address,
    isMuhurat: c.is_muhurat,
    reminderChannel: c.reminder_channel,
  }));

  const latestAsset = assetsRes.data?.[0];
  const payload =
    latestAsset?.payload && typeof latestAsset.payload === "object"
      ? (latestAsset.payload as Record<string, unknown>)
      : {};

  const declineReasons =
    payload.declineReasons && typeof payload.declineReasons === "object"
      ? (payload.declineReasons as Record<string, unknown>)
      : {};

  const guestRows = guestsRes.data ?? [];
  const guests: Guest[] = guestRows.map((g) => {
    const rawReason = declineReasons[g.id];
    return {
      id: g.id,
      name: g.name,
      phone: g.phone,
      side: g.side,
      group: g.guest_group,
      rsvpStatus: g.rsvp_status,
      lastWhatsappSent: g.last_whatsapp_sent,
      rsvpToken: g.rsvp_token,
      declineReason: typeof rawReason === "string" ? rawReason : null,
    };
  });

  const totalInvited = guests.length;
  const confirmedGuests = guests.filter((g) => g.rsvpStatus === "Yes").length;
  const pendingRsvps = guests.filter((g) => g.rsvpStatus === "Pending").length;

  const guestSide: GuestSide | null =
    payload.guestSide === "bride" || payload.guestSide === "groom"
      ? payload.guestSide
      : guests[0]?.side ?? null;

  const nicknames =
    typeof payload.nicknames === "string" ? payload.nicknames : "";

  const wedding: WeddingProfile = {
    coupleNames: w.couple_names ?? "",
    nicknames,
    city: w.city ?? "",
    dateRange: w.date_range ?? "",
    shortDateRange: w.short_date_range ?? "",
    hashtag: w.selected_hashtag ?? "",
    confirmedGuests,
    totalInvited,
    pendingRsvps,
    rsvpDueLabel: w.rsvp_due_label ?? "",
  };

  const rawQuota =
    payload.posterQuota &&
    typeof payload.posterQuota === "object" &&
    !Array.isArray(payload.posterQuota)
      ? (payload.posterQuota as Record<string, unknown>)
      : {};

  const studio: StudioSavedState = {
    coupleNamesInput:
      typeof payload.coupleNamesInput === "string"
        ? payload.coupleNamesInput
        : "",
    selectedCeremony:
      typeof payload.selectedCeremony === "string"
        ? payload.selectedCeremony
        : ceremonies[0]?.name ?? "Sangeet",
    selectedVibe:
      typeof latestAsset?.vibe === "string"
        ? (latestAsset.vibe as StudioVibe)
        : "Royal",
    hashtags: Array.isArray(payload.hashtags)
      ? payload.hashtags.filter((t): t is string => typeof t === "string")
      : w.selected_hashtag
      ? [w.selected_hashtag]
      : [],
    activeHashtag: latestAsset?.hashtag || w.selected_hashtag || "",
    posterStyle:
      typeof latestAsset?.poster_style === "string"
        ? (latestAsset.poster_style as PosterStyle)
        : "Royal Heritage",
    posterMode: payload.posterMode === "ceremony" ? "ceremony" : "full",
    customNotes:
      typeof payload.customNotes === "string" ? payload.customNotes : "",
    generatedPosterUrl: latestAsset?.poster_url ?? null,
    generatedModelUsed:
      typeof payload.modelUsed === "string" ? payload.modelUsed : null,
    posterQuotaDate:
      typeof rawQuota.date === "string" ? rawQuota.date : "",
    posterQuotaCount:
      typeof rawQuota.count === "number" ? rawQuota.count : 0,
  };

  return {
    userId: user.id,
    weddingId: w.id,
    wedding,
    ceremonies,
    studio,
    guests,
    guestSide,
  };
}

async function ensureWeddingId(
  wedding: WeddingProfile
): Promise<{ userId: string; weddingId: string } | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: existing, error: selectErr } = await supabase
    .from("weddings")
    .select("id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);

  if (selectErr) {
    throw new Error(`Could not query weddings: ${selectErr.message}`);
  }

  if (existing && existing.length > 0) {
    return { userId: user.id, weddingId: existing[0].id };
  }

  const { data: inserted, error: insertErr } = await supabase
    .from("weddings")
    .insert({
      user_id: user.id,
      couple_names: wedding.coupleNames || "Your Wedding",
      city: wedding.city || "",
      date_range: wedding.dateRange || "",
      short_date_range: wedding.shortDateRange || wedding.dateRange || "",
      selected_hashtag: wedding.hashtag || null,
      rsvp_due_label: wedding.rsvpDueLabel || "",
    })
    .select("id")
    .single();

  if (insertErr || !inserted) {
    throw new Error(
      `Could not create wedding row: ${insertErr?.message || "Unknown error"}`
    );
  }
  return { userId: user.id, weddingId: inserted.id };
}

export async function saveWeddingToDb(
  wedding: WeddingProfile
): Promise<string | null> {
  const ensured = await ensureWeddingId(wedding);
  if (!ensured) return null;

  const supabase = createClient();
  const { error: updateErr } = await supabase
    .from("weddings")
    .update({
      couple_names: wedding.coupleNames,
      city: wedding.city,
      date_range: wedding.dateRange,
      short_date_range: wedding.shortDateRange || wedding.dateRange,
      selected_hashtag: wedding.hashtag || null,
      rsvp_due_label: wedding.rsvpDueLabel,
    })
    .eq("id", ensured.weddingId);

  if (updateErr) {
    throw new Error(`Could not save wedding details: ${updateErr.message}`);
  }

  // Persist nicknames inside creative_assets.payload so it survives login
  const { data: assets } = await supabase
    .from("creative_assets")
    .select("id, payload")
    .eq("wedding_id", ensured.weddingId)
    .order("created_at", { ascending: false })
    .limit(1);

  const existingAsset = assets?.[0];
  if (existingAsset) {
    const prevPayload =
      existingAsset.payload && typeof existingAsset.payload === "object"
        ? (existingAsset.payload as Record<string, Json>)
        : {};
    await supabase
      .from("creative_assets")
      .update({
        payload: { ...prevPayload, nicknames: wedding.nicknames },
      })
      .eq("id", existingAsset.id);
  } else if (wedding.nicknames.trim()) {
    await supabase.from("creative_assets").insert({
      wedding_id: ensured.weddingId,
      hashtag: wedding.hashtag || "",
      payload: { nicknames: wedding.nicknames },
    });
  }

  return ensured.weddingId;
}

export async function upsertCeremonyToDb(
  ceremony: Ceremony,
  wedding: WeddingProfile
): Promise<Ceremony> {
  const ensured = await ensureWeddingId(wedding);
  if (!ensured) return ceremony;

  const supabase = createClient();

  if (ceremony.isMuhurat) {
    await supabase
      .from("ceremonies")
      .update({
        is_muhurat: false,
        reminder_channel: "WhatsApp + SMS · T−24h",
      })
      .eq("wedding_id", ensured.weddingId)
      .eq("is_muhurat", true);

    await supabase
      .from("weddings")
      .update({
        muhurat_at: `${ceremony.date}T${ceremony.startTime}:00+05:30`,
      })
      .eq("id", ensured.weddingId);
  }

  if (isUuid(ceremony.id)) {
    const { error } = await supabase
      .from("ceremonies")
      .update({
        name: ceremony.name,
        ceremony_date: ceremony.date,
        start_time: ceremony.startTime,
        end_time: ceremony.endTime,
        venue_name: ceremony.venueName,
        venue_address: ceremony.venueAddress,
        is_muhurat: ceremony.isMuhurat,
        reminder_channel: ceremony.reminderChannel,
      })
      .eq("id", ceremony.id);

    if (error) {
      throw new Error(`Could not update ceremony: ${error.message}`);
    }
    return ceremony;
  }

  const { data: inserted, error: insertErr } = await supabase
    .from("ceremonies")
    .insert({
      wedding_id: ensured.weddingId,
      name: ceremony.name,
      ceremony_date: ceremony.date,
      start_time: ceremony.startTime,
      end_time: ceremony.endTime,
      venue_name: ceremony.venueName,
      venue_address: ceremony.venueAddress,
      is_muhurat: ceremony.isMuhurat,
      reminder_channel: ceremony.reminderChannel,
    })
    .select("id")
    .single();

  if (insertErr || !inserted?.id) {
    throw new Error(
      `Could not save ceremony: ${insertErr?.message || "Unknown error"}`
    );
  }
  return { ...ceremony, id: inserted.id };
}

export async function deleteCeremonyFromDb(ceremonyId: string): Promise<void> {
  if (!isUuid(ceremonyId)) return;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("ceremonies")
    .delete()
    .eq("id", ceremonyId);
  if (error) {
    throw new Error(`Could not delete ceremony: ${error.message}`);
  }
}

export async function saveStudioToDb(
  studio: StudioSavedState,
  wedding: WeddingProfile
): Promise<void> {
  const ensured = await ensureWeddingId(wedding);
  if (!ensured) return;

  const supabase = createClient();

  if (studio.activeHashtag) {
    await supabase
      .from("weddings")
      .update({ selected_hashtag: studio.activeHashtag })
      .eq("id", ensured.weddingId);
  }

  const { data: existing, error: selectErr } = await supabase
    .from("creative_assets")
    .select("id, payload")
    .eq("wedding_id", ensured.weddingId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (selectErr) {
    throw new Error(`Could not load creative assets: ${selectErr.message}`);
  }

  const prevPayload =
    existing?.[0]?.payload && typeof existing[0].payload === "object"
      ? (existing[0].payload as Record<string, Json>)
      : {};

  const nextPayload: Record<string, Json> = {
    ...prevPayload,
    coupleNamesInput: studio.coupleNamesInput,
    selectedCeremony: studio.selectedCeremony,
    hashtags: studio.hashtags,
    customNotes: studio.customNotes,
    posterMode: studio.posterMode,
    modelUsed: studio.generatedModelUsed,
  };

  if (existing && existing.length > 0) {
    const { error: updateErr } = await supabase
      .from("creative_assets")
      .update({
        hashtag: studio.activeHashtag || "",
        vibe: studio.selectedVibe,
        poster_style: studio.posterStyle,
        poster_url: studio.generatedPosterUrl,
        payload: nextPayload,
      })
      .eq("id", existing[0].id);

    if (updateErr) {
      throw new Error(`Could not update studio state: ${updateErr.message}`);
    }
  } else {
    const { error: insertErr } = await supabase.from("creative_assets").insert({
      wedding_id: ensured.weddingId,
      hashtag: studio.activeHashtag || "",
      vibe: studio.selectedVibe,
      poster_style: studio.posterStyle,
      poster_url: studio.generatedPosterUrl,
      payload: nextPayload,
    });

    if (insertErr) {
      throw new Error(`Could not save studio state: ${insertErr.message}`);
    }
  }
}

export async function saveGuestSideToDb(
  side: GuestSide,
  wedding: WeddingProfile
): Promise<void> {
  const ensured = await ensureWeddingId(wedding);
  if (!ensured) return;

  const supabase = createClient();
  const { data: assets } = await supabase
    .from("creative_assets")
    .select("id, payload")
    .eq("wedding_id", ensured.weddingId)
    .order("created_at", { ascending: false })
    .limit(1);

  const existingAsset = assets?.[0];
  if (existingAsset) {
    const prevPayload =
      existingAsset.payload && typeof existingAsset.payload === "object"
        ? (existingAsset.payload as Record<string, Json>)
        : {};
    const { error } = await supabase
      .from("creative_assets")
      .update({
        payload: { ...prevPayload, guestSide: side },
      })
      .eq("id", existingAsset.id);

    if (error) {
      throw new Error(`Could not save guest side: ${error.message}`);
    }
  } else {
    const { error } = await supabase.from("creative_assets").insert({
      wedding_id: ensured.weddingId,
      hashtag: wedding.hashtag || "",
      payload: { guestSide: side },
    });

    if (error) {
      throw new Error(`Could not save guest side: ${error.message}`);
    }
  }
}

export async function upsertGuestToDb(
  guest: Guest,
  wedding: WeddingProfile
): Promise<Guest> {
  const ensured = await ensureWeddingId(wedding);
  if (!ensured) return guest;

  const supabase = createClient();

  if (isUuid(guest.id)) {
    const { error } = await supabase
      .from("guests")
      .update({
        name: guest.name,
        phone: guest.phone,
        side: guest.side,
        guest_group: guest.group,
        rsvp_status: guest.rsvpStatus,
        last_whatsapp_sent: guest.lastWhatsappSent,
      })
      .eq("id", guest.id);

    if (error) {
      throw new Error(`Could not update guest: ${error.message}`);
    }
    return guest;
  }

  const { data: inserted, error: insertErr } = await supabase
    .from("guests")
    .insert({
      wedding_id: ensured.weddingId,
      name: guest.name,
      phone: guest.phone,
      side: guest.side,
      guest_group: guest.group,
      rsvp_status: guest.rsvpStatus,
      last_whatsapp_sent: guest.lastWhatsappSent,
      rsvp_token: guest.rsvpToken,
    })
    .select("id")
    .single();

  if (insertErr || !inserted?.id) {
    throw new Error(
      `Could not save guest: ${insertErr?.message || "Unknown error"}`
    );
  }
  return { ...guest, id: inserted.id };
}

export async function insertGuestsToDb(
  guests: Guest[],
  wedding: WeddingProfile
): Promise<Guest[]> {
  if (guests.length === 0) return [];
  const ensured = await ensureWeddingId(wedding);
  if (!ensured) return guests;

  const supabase = createClient();
  const rows = guests.map((g) => ({
    wedding_id: ensured.weddingId,
    name: g.name,
    phone: g.phone,
    side: g.side,
    guest_group: g.group,
    rsvp_status: g.rsvpStatus,
    last_whatsapp_sent: g.lastWhatsappSent,
    rsvp_token: g.rsvpToken,
  }));

  const { data: inserted, error } = await supabase
    .from("guests")
    .insert(rows)
    .select("id");

  if (error || !inserted) {
    throw new Error(
      `Could not import guests: ${error?.message || "Unknown error"}`
    );
  }

  return guests.map((g, idx) => ({
    ...g,
    id: inserted[idx]?.id ?? g.id,
  }));
}

export async function markGuestsWhatsappSentToDb(
  guestIds: string[],
  sentLabel: string
): Promise<void> {
  const uuidIds = guestIds.filter((id) => isUuid(id));
  if (uuidIds.length === 0) return;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("guests")
    .update({ last_whatsapp_sent: sentLabel })
    .in("id", uuidIds);

  if (error) {
    throw new Error(`Could not update WhatsApp status: ${error.message}`);
  }
}

export async function deleteGuestFromDb(guestId: string): Promise<void> {
  if (!isUuid(guestId)) return;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.from("guests").delete().eq("id", guestId);
  if (error) {
    throw new Error(`Could not delete guest: ${error.message}`);
  }
}
