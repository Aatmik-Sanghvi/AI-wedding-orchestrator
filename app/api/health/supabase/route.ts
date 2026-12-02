import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        message:
          "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("venue_menus")
      .select("id", { count: "exact", head: true });

    if (error) {
      return NextResponse.json(
        {
          configured: true,
          connected: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      configured: true,
      connected: true,
      message: "Supabase connection is healthy.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        connected: false,
        message: err instanceof Error ? err.message : "Unknown Supabase error",
      },
      { status: 500 }
    );
  }
}
