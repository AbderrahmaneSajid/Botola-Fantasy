"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { mockPlayers, type MockPlayer, type PlayerPosition } from "@/lib/data/mock-data";
import { loadPlayers, type PlayerDataSource } from "@/lib/data/player-data";
import { SQUAD_RULES } from "@/lib/rules/squad";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ClubLogo, PlayerAvatar } from "@/components/player-media";

const positionLabels: Record<PlayerPosition, string> = { GK: "Goalkeepers", DEF: "Defenders", MID: "Midfielders", FWD: "Forwards" };
const positionOrder: PlayerPosition[] = ["GK", "DEF", "MID", "FWD"];
const localSquadKey = "botola-fantasy-squad";

function money(value: number) {
  return `${value.toFixed(1)}m`;
}

function readLocalSquad() {
  if (typeof window === "undefined") return [];
  const localSquad = window.localStorage.getItem(localSquadKey);
  if (!localSquad) return [];
  try {
    const ids = JSON.parse(localSquad) as unknown;
    return Array.isArray(ids) ? ids.filter((id): id is number => typeof id === "number") : [];
  } catch {
    window.localStorage.removeItem(localSquadKey);
    return [];
  }
}

export default function SquadPage() {
  const [selectedIds, setSelectedIds] = useState<number[]>(readLocalSquad);
  const [players, setPlayers] = useState<MockPlayer[]>(mockPlayers);
  const [dataSource, setDataSource] = useState<PlayerDataSource>("sample");
  const [position, setPosition] = useState<"ALL" | PlayerPosition>("ALL");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const availablePlayerIds = useRef(new Set(mockPlayers.map((player) => player.id)));

  useEffect(() => {
    let cancelled = false;
    void loadPlayers().then(({ players: loadedPlayers, source }) => {
      if (!cancelled) {
        availablePlayerIds.current = new Set(loadedPlayers.map((player) => player.id));
        setPlayers(loadedPlayers);
        setDataSource(source);
        setSelectedIds((current) => {
          const next = current.filter((id) => availablePlayerIds.current.has(id));
          if (next.length !== current.length) window.localStorage.setItem(localSquadKey, JSON.stringify(next));
          return next;
        });
      }
    });

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return () => { cancelled = true; };
    void supabase.rpc("get_my_squad").then(({ data, error }) => {
      if (!cancelled && !error && Array.isArray(data) && data.length > 0) {
        const ids = data.map(Number).filter((id) => availablePlayerIds.current.has(id));
        if (ids.length > 0) setSelectedIds(ids);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const selectedPlayers = useMemo(() => players.filter((player) => selectedIds.includes(player.id)), [players, selectedIds]);
  const counts = useMemo(() => selectedPlayers.reduce<Record<PlayerPosition, number>>((result, player) => {
    result[player.position] += 1;
    return result;
  }, { GK: 0, DEF: 0, MID: 0, FWD: 0 }), [selectedPlayers]);
  const clubCounts = useMemo(() => selectedPlayers.reduce<Record<string, number>>((result, player) => {
    result[player.club] = (result[player.club] ?? 0) + 1;
    return result;
  }, {}), [selectedPlayers]);
  const totalValue = selectedPlayers.reduce((total, player) => total + player.price, 0);
  const filteredPlayers = players.filter((player) => {
    const matchesPosition = position === "ALL" || player.position === position;
    const search = query.toLowerCase();
    return matchesPosition && (player.name.toLowerCase().includes(search) || player.club.toLowerCase().includes(search));
  });
  const isComplete = selectedIds.length === SQUAD_RULES.squadSize && positionOrder.every((key) => counts[key] === SQUAD_RULES.positions[key]);

  function togglePlayer(player: MockPlayer) {
    setSaved(false);
    setMessage("");
    if (selectedIds.includes(player.id)) {
      setSelectedIds((current) => current.filter((id) => id !== player.id));
      return;
    }
    if (selectedIds.length >= SQUAD_RULES.squadSize) return setMessage("Your squad already has 15 players.");
    if (counts[player.position] >= SQUAD_RULES.positions[player.position]) return setMessage(`You can only select ${SQUAD_RULES.positions[player.position]} ${positionLabels[player.position].toLowerCase()}.`);
    if ((clubCounts[player.club] ?? 0) >= SQUAD_RULES.maximumFromOneClub) return setMessage("You can select a maximum of 3 players from one club.");
    if (totalValue + player.price > SQUAD_RULES.budgetDh / 1_000_000) return setMessage("This player would take you over the 100m budget.");
    setSelectedIds((current) => [...current, player.id]);
  }

  async function saveSquad() {
    if (!isComplete) return setMessage("Complete every position before saving your squad.");
    setSaving(true);
    setMessage("");
    window.localStorage.setItem(localSquadKey, JSON.stringify(selectedIds));

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setSaved(true);
      setMessage("Squad saved on this device. Add Supabase keys to sync it.");
      setSaving(false);
      return;
    }

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userData.user) {
        setSaved(true);
        setMessage("Squad saved on this device. Sign in to sync it across devices.");
        return;
      }
      const { error } = await supabase.rpc("save_squad", { p_player_ids: selectedIds, p_gameweek_id: 1 });
      if (error) throw error;
      setSaved(true);
      setMessage("Squad saved to your account.");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Supabase could not save the squad.";
      setMessage(`Saved locally, but sync failed: ${reason}`);
    } finally {
      setSaving(false);
    }
  }

  return <div className="app-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>Botola <b>Fantasy</b></span></Link><nav className="main-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link className="active" href="/squad">My squad</Link><Link href="/transfers">Transfers</Link><Link href="/leagues">Leagues</Link></nav><div className="profile"><span className="notification">2</span><Link className="avatar" href="/login">AB</Link><Link className="profile-name" href="/login">Abderrahmane</Link><span className="chevron">⌄</span></div></header>
    <main className="content squad-builder-page">
      <section className="welcome"><div><p className="eyebrow">Gameweek 01 · squad setup</p><h1>Build your <span>squad.</span></h1><p className="welcome-copy">Choose 15 players within the 100m budget. You can select up to 3 players from one club.</p></div><div className="squad-summary"><strong>{selectedIds.length}<small>/15 players</small></strong><span>{money(totalValue)} of 100m used</span><Link className="squad-auth-link" href="/login">Sign in to sync →</Link></div></section>
      <div className="builder-grid">
      <section className="card player-market"><div className="card-head"><div><p className="label">{dataSource === "database" ? "Live player pool" : "Player pool"}</p><h2>Choose your players</h2></div><span className="market-count">{filteredPlayers.length} players</span></div><div className="market-controls"><input aria-label="Search players" placeholder="Search player or club" value={query} onChange={(event) => setQuery(event.target.value)} /><select aria-label="Filter by position" value={position} onChange={(event) => setPosition(event.target.value as "ALL" | PlayerPosition)}><option value="ALL">All positions</option>{positionOrder.map((key) => <option key={key} value={key}>{positionLabels[key]}</option>)}</select></div><div className="player-table"><div className="player-table-head"><span>Player</span><span>Position</span><span>Price</span><span /></div>{filteredPlayers.map((player) => { const selected = selectedIds.includes(player.id); return <button className={`market-player${selected ? " selected" : ""}`} key={player.id} type="button" onClick={() => togglePlayer(player)}><span className="market-player-name"><PlayerAvatar player={player} className="player-initials" /><span><strong>{player.name}</strong><small className="club-line"><ClubLogo src={player.clubLogo} name={player.club} />{player.club}</small></span></span><span className="position-tag">{player.position}</span><span className="player-price">{money(player.price)}</span><span className="add-player">{selected ? "✓" : "+"}</span></button>; })}</div></section>
        <aside className="card selected-squad"><div className="card-head"><div><p className="label">Your squad</p><h2>Selection</h2></div><span className="budget-pill">{money(100 - totalValue)} left</span></div><div className="position-checks">{positionOrder.map((key) => <div className={`position-check${counts[key] === SQUAD_RULES.positions[key] ? " complete" : ""}`} key={key}><span>{key}</span><strong>{counts[key]} / {SQUAD_RULES.positions[key]}</strong></div>)}</div><div className="selected-list">{selectedPlayers.length === 0 ? <p className="empty-selection">Your selected players will appear here.</p> : selectedPlayers.map((player) => <div className="selected-player" key={player.id}><PlayerAvatar player={player} className="player-initials" /><span><strong>{player.name}</strong><small className="club-line"><ClubLogo src={player.clubLogo} name={player.club} />{player.position} · {player.club}</small></span><button type="button" aria-label={`Remove ${player.name}`} onClick={() => togglePlayer(player)}>×</button></div>)}</div><div className="save-area"><p className={message ? "builder-message" : "builder-message hidden"}>{message}</p><button className="save-squad" type="button" disabled={!isComplete || saving} onClick={() => void saveSquad()}>{saving ? "Saving…" : saved ? "Squad saved ✓" : "Save squad"}</button></div></aside>
      </div>
    </main>
    <nav className="bottom-nav" aria-label="Mobile navigation"><Link href="/">⌂<small>Home</small></Link><Link className="active" href="/squad">♙<small>Squad</small></Link><Link href="/transfers">⇄<small>Transfers</small></Link><Link href="/leagues">♜<small>Leagues</small></Link></nav>
  </div>;
}
