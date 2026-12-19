import { fetchBotolaPlayers } from "@/lib/api-football/client";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const syncSecret = process.env.API_SYNC_SECRET;
  const authorization = request.headers.get("authorization");
  if (!syncSecret || authorization !== `Bearer ${syncSecret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return Response.json({ error: "Missing Supabase service-role/secret key" }, { status: 503 });
  }

  try {
    const { players, leagueId, season } = await fetchBotolaPlayers();
    if (players.length === 0) return Response.json({ error: "API-Football returned no players" }, { status: 502 });

    const clubNames = [...new Set(players.map((player) => player.clubName))];
    const { data: existingClubs, error: existingClubsError } = await supabase
      .from("clubs")
      .select("id, name, short_name")
      .in("name", clubNames);
    if (existingClubsError) throw new Error(`Existing clubs lookup failed: ${existingClubsError.message}`);

    const existingByName = new Map((existingClubs ?? []).map((club) => [club.name, club]));
    const clubIdsByName = new Map<string, string>();
    const clubs = [...new Map(players.map((player) => {
      const existing = existingByName.get(player.clubName);
      const id = existing?.id ?? player.clubId;
      clubIdsByName.set(player.clubName, id);
      return [id, {
        id,
        name: player.clubName,
        short_name: existing?.short_name ?? `API${player.clubId.replace("api-", "")}`,
      logo_url: player.clubLogo,
      }];
    })).values()];
    const { error: clubsError } = await supabase.from("clubs").upsert(clubs, { onConflict: "id" });
    if (clubsError) throw new Error(`Clubs sync failed: ${clubsError.message}`);

    const { error: deactivateError } = await supabase
      .from("players")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("is_active", true);
    if (deactivateError) throw new Error(`Player cleanup failed: ${deactivateError.message}`);

    const playerRows = players.map((player) => ({
      id: player.id,
      club_id: clubIdsByName.get(player.clubName) ?? player.clubId,
      name: player.name,
      position: player.position,
      initials: player.initials,
      initial_price_dh: player.priceDh,
      current_price_dh: player.priceDh,
      status: "available",
      is_active: true,
      updated_at: new Date().toISOString(),
      photo_url: player.image,
    }));
    const { error: playersError } = await supabase.from("players").upsert(playerRows, { onConflict: "id" });
    if (playersError) throw new Error(`Players sync failed: ${playersError.message}`);

    return Response.json({ synced: players.length, leagueId, season });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Player sync failed";
    return Response.json({ error: message }, { status: 502 });
  }
}
