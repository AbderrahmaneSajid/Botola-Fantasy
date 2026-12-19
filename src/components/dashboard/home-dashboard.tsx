"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { loadPlayers, type PlayerDataSource } from "@/lib/data/player-data";
import { mockPlayers, type MockPlayer } from "@/lib/data/mock-data";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { PlayerAvatar } from "@/components/player-media";

const localSquadKey = "botola-fantasy-squad";

function readLocalSquad() {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(localSquadKey) ?? "[]") as unknown;
    return Array.isArray(value) ? value.filter((id): id is number => typeof id === "number") : [];
  } catch {
    return [];
  }
}

function Player({ player, captain = false }: { player?: MockPlayer; captain?: boolean }) {
  return <div className={`player${captain ? " captain" : ""}`}><PlayerAvatar player={player} className="player-ball" /><span className="player-name">{player ? player.name.split(" ").at(-1) : "Select"}</span></div>;
}

function PlayerRow({ players, size, captainIndex }: { players: MockPlayer[]; size: number; captainIndex?: number }) {
  return <div className="pitch-row">{Array.from({ length: size }, (_, index) => <Player key={players[index]?.id ?? `empty-${index}`} player={players[index]} captain={index === captainIndex} />)}</div>;
}

export function HomeDashboard() {
  const [players, setPlayers] = useState<MockPlayer[]>(mockPlayers);
  const [selectedIds, setSelectedIds] = useState<number[]>(readLocalSquad);
  const [dataSource, setDataSource] = useState<PlayerDataSource>("sample");
  const availablePlayerIds = useRef(new Set(mockPlayers.map((player) => player.id)));

  useEffect(() => {
    let cancelled = false;
    const supabase = createSupabaseBrowserClient();
    void loadPlayers().then(({ players: loadedPlayers, source }) => {
      if (cancelled) return;
      availablePlayerIds.current = new Set(loadedPlayers.map((player) => player.id));
      setPlayers(loadedPlayers);
      setDataSource(source);
      setSelectedIds((current) => current.filter((id) => availablePlayerIds.current.has(id)));

      if (supabase) {
        void supabase.rpc("get_my_squad").then(({ data, error }) => {
          if (cancelled || error || !Array.isArray(data)) return;
          const ids = data.map(Number).filter((id) => availablePlayerIds.current.has(id));
          if (ids.length > 0) setSelectedIds(ids);
        });
      }
    });

    return () => { cancelled = true; };
  }, []);

  const selectedPlayers = useMemo(() => players.filter((player) => selectedIds.includes(player.id)), [players, selectedIds]);
  const forwards = selectedPlayers.filter((player) => player.position === "FWD").slice(0, 3);
  const midfielders = selectedPlayers.filter((player) => player.position === "MID").slice(0, 4);
  const defenders = selectedPlayers.filter((player) => player.position === "DEF").slice(0, 3);
  const goalkeepers = selectedPlayers.filter((player) => player.position === "GK").slice(0, 1);

  return <div className="app-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>Botola <b>Fantasy</b></span></Link><nav className="main-nav" aria-label="Main navigation"><Link className="active" href="/">Home</Link><Link href="/squad">My squad</Link><Link href="/transfers">Transfers</Link><Link href="/leagues">Leagues</Link></nav><div className="profile"><span className="notification">2</span><span className="avatar">AB</span><span className="profile-name">Abderrahmane</span><span className="chevron">⌄</span></div></header>
    <main className="content">
      <section className="welcome"><div><p className="eyebrow">Gameweek 01 · {dataSource === "database" ? "live data" : "sample data"}</p><h1>Good evening, <span>Abderrahmane.</span></h1><p className="welcome-copy">Your team is ready. There is still time to make your final call.</p></div><div className="deadline"><span className="deadline-icon">◷</span><div><small>Deadline in</small><strong>2d 04h 18m</strong></div><Link className="set-link" href="/squad">Set team →</Link></div></section>
      <section className="stats"><div className="stat-card"><p className="label">Gameweek points</p><div className="stat-value">54</div><div className="stat-change">+12 from last week</div></div><div className="stat-card"><p className="label">Overall rank</p><div className="stat-value">12,847</div><div className="stat-change">↑ 2,106 places</div></div><div className="stat-card"><p className="label">Team value</p><div className="stat-value">94.5m</div><div className="stat-change">+0.5m this week</div></div><div className="stat-card"><p className="label">Budget remaining</p><div className="stat-value">5.5m</div><div className="stat-change down">1 free transfer</div></div></section>
      <section className="main-grid">
        <article className="card squad-card"><div className="card-head"><div><p className="label">Your squad · 3-4-3 {dataSource === "database" ? "· live" : ""}</p><h2>Starting XI</h2><div className="squad-meta"><span>Gameweek 01</span><span className="dot" /><span>Captain: {forwards[0]?.name.split(" ").at(-1) ?? "Not set"}</span></div></div><Link className="view-link" href="/squad">Manage squad →</Link></div><div className="pitch"><PlayerRow players={forwards} size={3} captainIndex={0} /><PlayerRow players={midfielders} size={4} /><PlayerRow players={defenders} size={3} /><PlayerRow players={goalkeepers} size={1} /></div><div className="pitch-footer"><div className="points-large">54 <small>GW points</small></div><div className="rank-move">↑ 2,106 rank places</div><span className="formation-pill">3-4-3</span></div></article>
        <div className="side-stack">
          <article className="card"><div className="card-head"><div><p className="label">Next fixtures</p><h2>Plan ahead</h2></div><Link className="view-link" href="/fixtures">All fixtures</Link></div><div className="fixture-list"><div className="fixture"><div className="team"><span className="crest">WAC</span>Wydad</div><div className="fixture-score"><strong>Sat 20:00</strong>GW1</div><div className="team away">FUS<span className="crest red">FUS</span></div></div><div className="fixture"><div className="team"><span className="crest blue">RCA</span>Raja</div><div className="fixture-score"><strong>Sun 18:00</strong>GW1</div><div className="team away">MCO<span className="crest orange">MCO</span></div></div><div className="fixture"><div className="team"><span className="crest">FAR</span>AS FAR</div><div className="fixture-score"><strong>Sat 18:00</strong>GW2</div><div className="team away">MAS<span className="crest blue">MAS</span></div></div></div></article>
          <article className="card"><div className="card-head"><div><p className="label">Market watch</p><h2>Price movers</h2></div><Link className="view-link" href="/transfers">View market</Link></div><div className="mini-row"><span className="badge">YF</span><div><strong>El Fahli</strong><small>RS Berkane · FWD</small></div><span className="movement rise">↑ 0.2m</span></div><div className="mini-row"><span className="badge">RH</span><div><strong>Hrimat</strong><small>AS FAR · MID</small></div><span className="movement rise">↑ 0.1m</span></div><div className="mini-row"><span className="badge">AD</span><div><strong>Dari</strong><small>Wydad · DEF</small></div><span className="movement fall">↓ 0.1m</span></div></article>
          <article className="card"><div className="card-head"><div><p className="label">Your league</p><h2>Casa Football Club</h2></div><Link className="view-link" href="/leagues">Full table</Link></div><div className="league-highlight"><span className="league-avatar">M</span><div><strong>4th place</strong><small>8 managers · 54 points</small></div><div className="league-rank">#04<small>↑ 1</small></div></div><div className="mini-row"><span>1</span><div><strong>Hamza FC</strong><small>72 points</small></div><span /></div><div className="mini-row"><span>2</span><div><strong>Atlas Lions</strong><small>68 points</small></div><span /></div></article>
        </div>
      </section>
    </main>
    <nav className="bottom-nav" aria-label="Mobile navigation"><Link className="active" href="/">⌂<small>Home</small></Link><Link href="/squad">♙<small>Squad</small></Link><Link href="/transfers">⇄<small>Transfers</small></Link><Link href="/leagues">♜<small>Leagues</small></Link></nav>{dataSource === "sample" && <span className="sample-tag">SAMPLE DATA</span>}
  </div>;
}
