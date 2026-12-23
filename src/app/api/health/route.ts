import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();
  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  };

  const supabase = createClient();
  if (!supabase) {
    return NextResponse.json(
      {
        status: "error",
        supabase: "not_configured",
        timestamp,
      },
      { status: 503, headers }
    );
  }

  try {
    const { error } = await supabase
      .from("cafe_settings")
      .select("id", { count: "exact", head: true })
      .limit(1);

    if (error) {
      return NextResponse.json(
        {
          status: "error",
          supabase: "disconnected",
          error: error.message,
          timestamp,
        },
        { status: 503, headers }
      );
    }

    return NextResponse.json(
      {
        status: "ok",
        supabase: "connected",
        timestamp,
      },
      { status: 200, headers }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      {
        status: "error",
        supabase: "disconnected",
        error: message,
        timestamp,
      },
      { status: 503, headers }
    );
  }
}
