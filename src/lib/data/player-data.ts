import { mockPlayers, type MockPlayer } from "@/lib/data/mock-data";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type PlayerDataSource = "database" | "sample";

type PlayerRow = {
  id: number;
  name: string;
  position: MockPlayer["position"];
  initials: string;
  current_price_dh: number;
  club_id: string;
  photo_url?: string | null;
  clubs?: { name?: string; logo_url?: string | null } | { name?: string; logo_url?: string | null }[] | null;
};

export async function loadPlayers(): Promise<{ players: MockPlayer[]; source: PlayerDataSource }> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return { players: mockPlayers, source: "sample" };

  const primaryResult = await supabase
    .from("players")
    .select("id, name, position, initials, current_price_dh, photo_url, club_id, clubs(name, logo_url)")
    .eq("is_active", true)
    .order("position")
    .order("name");
  let data: unknown = primaryResult.data;
  let error = primaryResult.error;

  if (error) {
    const legacyResult = await supabase
      .from("players")
      .select("id, name, position, initials, current_price_dh, club_id, clubs(name)")
      .eq("is_active", true)
      .order("position")
      .order("name");
    data = legacyResult.data;
    error = legacyResult.error;
  }

  if (error || !Array.isArray(data) || data.length === 0) return { players: mockPlayers, source: "sample" };

  const players = (data as unknown as PlayerRow[]).map((player) => {
    const clubRelation = Array.isArray(player.clubs) ? player.clubs[0] : player.clubs;
    return {
      id: Number(player.id),
      name: player.name,
      club: clubRelation?.name ?? player.club_id,
      position: player.position,
      initials: player.initials,
      price: Number(player.current_price_dh) / 1_000_000,
      image: player.photo_url ?? null,
      clubLogo: clubRelation?.logo_url ?? null,
    } satisfies MockPlayer;
  });

  return { players, source: "database" };
}
