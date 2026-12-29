import { createClient } from "@/lib/supabase/server";
import { fetchCompletedExpeditionStops } from "@/lib/game/repository";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json(
      { isAuthenticated: false, completedStopIds: [] },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const completedStopIds = await fetchCompletedExpeditionStops();

    return Response.json(
      { isAuthenticated: true, completedStopIds },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memuat progres ekspedisi:", error);
    return Response.json(
      { error: "Progres ekspedisi gagal dimuat.", isAuthenticated: true },
      {
        status: 500,
        headers: { "Cache-Control": "private, no-store" },
      }
    );
  }
}
