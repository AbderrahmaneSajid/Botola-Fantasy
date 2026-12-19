const API_FOOTBALL_BASE_URL = "https://v3.football.api-sports.io";

export type ApiPlayerPosition = "GK" | "DEF" | "MID" | "FWD";

export type BotolaPlayer = {
  id: number;
  clubId: string;
  clubName: string;
  clubLogo: string;
  name: string;
  position: ApiPlayerPosition;
  initials: string;
  priceDh: number;
  image: string | null;
};

type ApiFootballResponse<T> = {
  response: T;
  errors?: Record<string, string> | string[];
  paging?: { current: number; total: number };
};

type ApiPlayerRow = {
  player: {
    id: number;
    name?: string | null;
    firstname?: string | null;
    lastname?: string | null;
    photo?: string | null;
  };
  statistics?: Array<{
    team?: { id?: number | null; name?: string | null } | null;
    games?: { position?: string | null } | null;
  }>;
};

function apiConfig() {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) throw new Error("Missing API_FOOTBALL_KEY");

  return {
    key,
    leagueId: process.env.API_FOOTBALL_LEAGUE_ID || "200",
    season: process.env.API_FOOTBALL_SEASON || "2024",
    maxPages: Number(process.env.API_FOOTBALL_MAX_PAGES || "3"),
  };
}

function normalizePosition(position: string | null | undefined): ApiPlayerPosition | null {
  switch (position?.toLowerCase()) {
    case "goalkeeper":
      return "GK";
    case "defender":
      return "DEF";
    case "midfielder":
      return "MID";
    case "attacker":
      return "FWD";
    default:
      return null;
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length > 1
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function defaultPrice(position: ApiPlayerPosition) {
  return { GK: 4_000_000, DEF: 4_000_000, MID: 5_000_000, FWD: 6_000_000 }[position];
}

function hasApiErrors(errors: ApiFootballResponse<unknown>["errors"]) {
  return Array.isArray(errors) ? errors.length > 0 : Boolean(errors && Object.keys(errors).length > 0);
}

export async function fetchBotolaPlayers(): Promise<{ players: BotolaPlayer[]; leagueId: string; season: string }> {
  const config = apiConfig();
  const rows: ApiPlayerRow[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const url = new URL(`${API_FOOTBALL_BASE_URL}/players`);
    url.searchParams.set("league", config.leagueId);
    url.searchParams.set("season", config.season);
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      headers: { "x-apisports-key": config.key },
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as ApiFootballResponse<ApiPlayerRow[]> | null;
    if (!response.ok) {
      const details = payload?.errors ? `: ${JSON.stringify(payload.errors)}` : "";
      throw new Error(`API-Football returned HTTP ${response.status}${details}`);
    }
    if (!payload) throw new Error("API-Football returned an empty response");

    if (hasApiErrors(payload.errors)) throw new Error(`API-Football error: ${JSON.stringify(payload.errors)}`);

    rows.push(...(payload.response ?? []));
    totalPages = Math.min(payload.paging?.total ?? page, config.maxPages);
    page += 1;
  } while (page <= totalPages);

  const players = rows.flatMap((row) => {
    const statistics = row.statistics?.find((item) => item.team?.id && item.games?.position) ?? row.statistics?.[0];
    const position = normalizePosition(statistics?.games?.position);
    const clubId = statistics?.team?.id;
    const clubName = statistics?.team?.name;
    const name = row.player.name || [row.player.firstname, row.player.lastname].filter(Boolean).join(" ");
    if (!position || !clubId || !clubName || !name) return [];

    return [{
      id: row.player.id,
      clubId: `api-${clubId}`,
      clubName,
      clubLogo: `https://media.api-sports.io/football/teams/${clubId}.png`,
      name,
      position,
      initials: initials(name),
      priceDh: defaultPrice(position),
      image: row.player.photo ?? null,
    }];
  });

  return {
    players: [...new Map(players.map((player) => [player.id, player])).values()],
    leagueId: config.leagueId,
    season: config.season,
  };
}
