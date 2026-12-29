import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json(
      { isAuthenticated: false, completedMissions: 0 },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const { count, error } = await supabase
    .from("game_sessions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "completed");

  return Response.json(
    {
      isAuthenticated: true,
      completedMissions: error ? 0 : count ?? 0,
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
