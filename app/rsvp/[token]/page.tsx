import { Suspense } from "react";
import Link from "next/link";
import {
  PublicRsvpCard,
  PublicRsvpCeremony,
} from "@/components/rsvp/public-rsvp-card";
import { createAdminClient } from "@/lib/supabase/admin";

interface RsvpPageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ ceremonies?: string }>;
}

async function RsvpContent({ params, searchParams }: RsvpPageProps) {
  const { token } = await params;
  const resolvedSearchParams = await searchParams;
  const decodedToken = decodeURIComponent(token).trim();
  const requestedCeremonyIds =
    typeof resolvedSearchParams.ceremonies === "string"
      ? resolvedSearchParams.ceremonies
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean)
      : [];

  let guest: {
    id: string;
    name: string;
    side: "bride" | "groom";
    guest_group: "Family" | "Friend" | "VIP";
    rsvp_status: "Yes" | "No" | "Pending";
    wedding_id: string;
  } | null = null;

  let wedding: {
    couple_names: string;
    city: string;
    date_range: string;
    selected_hashtag: string | null;
  } | null = null;

  let ceremonies: PublicRsvpCeremony[] = [];
  let initialDeclineReason: string | null = null;
  let configError: string | null = null;

  try {
    const supabase = createAdminClient();

    const { data: guestRow, error: guestErr } = await supabase
      .from("guests")
      .select("id, name, side, guest_group, rsvp_status, wedding_id")
      .eq("rsvp_token", decodedToken)
      .maybeSingle();

    if (guestErr) {
      configError = guestErr.message;
    } else if (guestRow) {
      guest = guestRow;

      const [weddingRes, ceremoniesRes, assetsRes] = await Promise.all([
        supabase
          .from("weddings")
          .select("couple_names, city, date_range, selected_hashtag")
          .eq("id", guestRow.wedding_id)
          .maybeSingle(),
        supabase
          .from("ceremonies")
          .select(
            "id, name, ceremony_date, start_time, end_time, venue_name, venue_address, is_muhurat"
          )
          .eq("wedding_id", guestRow.wedding_id)
          .order("ceremony_date", { ascending: true })
          .order("start_time", { ascending: true }),
        supabase
          .from("creative_assets")
          .select("payload")
          .eq("wedding_id", guestRow.wedding_id)
          .order("created_at", { ascending: false })
          .limit(1),
      ]);

      wedding = weddingRes.data ?? null;
      const allCeremonies: PublicRsvpCeremony[] = (ceremoniesRes.data ?? []).map(
        (c) => ({
          id: c.id,
          name: c.name,
          date: c.ceremony_date,
          startTime: c.start_time,
          endTime: c.end_time,
          venueName: c.venue_name,
          venueAddress: c.venue_address,
          isMuhurat: c.is_muhurat,
        })
      );

      ceremonies =
        requestedCeremonyIds.length > 0
          ? allCeremonies.filter((c) => requestedCeremonyIds.includes(c.id))
          : allCeremonies;

      const assetPayload = assetsRes.data?.[0]?.payload;
      if (
        assetPayload &&
        typeof assetPayload === "object" &&
        !Array.isArray(assetPayload)
      ) {
        const reasons = (assetPayload as Record<string, unknown>).declineReasons;
        if (reasons && typeof reasons === "object" && !Array.isArray(reasons)) {
          const r = (reasons as Record<string, unknown>)[guestRow.id];
          if (typeof r === "string" && r.trim()) {
            initialDeclineReason = r;
          }
        }
      }
    }
  } catch (err) {
    configError =
      err instanceof Error ? err.message : "Could not load invitation.";
  }

  if (configError || !guest) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
        <div className="w-full max-w-[480px] rounded-[18px] border border-border bg-card p-8 text-center">
          <h1 className="font-heading text-[28px] font-normal text-foreground">
            {configError ? "Unable to load invitation" : "Invitation not found"}
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground">
            {configError
              ? configError
              : "This personal RSVP link may have been removed or is invalid. Please ask the host for an updated link."}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground hover:opacity-90"
          >
            Back to Vows &amp; Hours
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PublicRsvpCard
        token={decodedToken}
        guestName={guest.name}
        guestSide={guest.side}
        guestGroup={guest.guest_group}
        initialStatus={guest.rsvp_status}
        initialDeclineReason={initialDeclineReason}
        coupleNames={wedding?.couple_names ?? "Our Wedding"}
        city={wedding?.city ?? ""}
        dateRange={wedding?.date_range ?? ""}
        hashtag={wedding?.selected_hashtag ?? null}
        ceremonies={ceremonies}
      />
    </main>
  );
}

export default function PublicRsvpPage({
  params,
  searchParams,
}: RsvpPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
          <div className="w-full max-w-[480px] rounded-[18px] border border-border bg-card p-8 text-center">
            <p className="font-heading text-[22px] text-foreground">
              Loading your invitation...
            </p>
          </div>
        </main>
      }
    >
      <RsvpContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
