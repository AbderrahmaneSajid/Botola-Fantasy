"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { mockPlayers, type MockPlayer, type PlayerPosition } from "@/lib/data/mock-data";
import { loadPlayers, type PlayerDataSource } from "@/lib/data/player-data";
import { ClubLogo, PlayerAvatar } from "@/components/player-media";

const positionLabels: Record<PlayerPosition, string> = { GK: "Goalkeepers", DEF: "Defenders", MID: "Midfielders", FWD: "Forwards" };
const movements: Record<number, number> = { 1: 0.2, 2: 0.1, 3: -0.1, 4: 0.2, 5: 0.1, 6: 0.1, 7: -0.1, 8: 0.1, 9: 0.1, 10: 0.1, 11: -0.1, 12: 0.1, 13: 0.1, 14: 0.2, 15: -0.1 };

function money(value: number) {
  return `${value.toFixed(1)}m`;
}

export default function TransfersPage() {
  const [players, setPlayers] = useState<MockPlayer[]>(mockPlayers);
  const [dataSource, setDataSource] = useState<PlayerDataSource>("sample");
  const [position, setPosition] = useState<"ALL" | PlayerPosition>("ALL");
  const [query, setQuery] = useState("");
  const [planned, setPlanned] = useState<number[]>([]);
  useEffect(() => {
    let cancelled = false;
    void loadPlayers().then(({ players: loadedPlayers, source }) => {
      if (!cancelled) {
        setPlayers(loadedPlayers);
        setDataSource(source);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const filteredPlayers = players.filter((player) => {
    const matchesPosition = position === "ALL" || player.position === position;
    const search = query.toLowerCase();
    return matchesPosition && (player.name.toLowerCase().includes(search) || player.club.toLowerCase().includes(search));
  });

  function toggleTransfer(id: number) {
    setPlanned((current) => current.includes(id) ? current.filter((playerId) => playerId !== id) : [...current, id]);
  }

  return <div className="app-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>Botola <b>Fantasy</b></span></Link><nav className="main-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="/squad">My squad</Link><Link className="active" href="/transfers">Transfers</Link><Link href="/leagues">Leagues</Link></nav><div className="profile"><span className="notification">2</span><span className="avatar">AB</span><span className="profile-name">Abderrahmane</span><span className="chevron">⌄</span></div></header>
    <main className="content transfer-page">
      <section className="welcome"><div><p className="eyebrow">Gameweek 01 · player market</p><h1>Make your <span>moves.</span></h1><p className="welcome-copy">One free transfer is available. Additional transfers cost 4 points each.</p></div><div className="squad-summary"><strong>{planned.length}<small> planned</small></strong><span>1 free transfer available</span></div></section>
      <section className="transfer-stats"><div className="card transfer-stat"><span>Free transfers</span><strong>1</strong><small>Saved transfers: 0 / 5</small></div><div className="card transfer-stat"><span>Transfer cost</span><strong>{planned.length > 1 ? `-${(planned.length - 1) * 4}` : "0"}</strong><small>Points before deadline</small></div><div className="card transfer-stat"><span>Budget remaining</span><strong>5.5m</strong><small>Current team value: 94.5m</small></div></section>
      <section className="card transfer-market"><div className="card-head"><div><p className="label">{dataSource === "database" ? "Live player market" : "Botola player market"}</p><h2>Available players</h2></div><span className="market-count">{filteredPlayers.length} players</span></div><div className="market-controls"><input aria-label="Search players" placeholder="Search player or club" value={query} onChange={(event) => setQuery(event.target.value)} /><select aria-label="Filter by position" value={position} onChange={(event) => setPosition(event.target.value as "ALL" | PlayerPosition)}><option value="ALL">All positions</option>{Object.entries(positionLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div><div className="transfer-table"><div className="transfer-table-head"><span>Player</span><span>Position</span><span>Price</span><span>Change</span><span /></div>{filteredPlayers.map((player) => { const movement = movements[player.id] ?? 0; const queued = planned.includes(player.id); return <div className={`transfer-row${queued ? " queued" : ""}`} key={player.id}><span className="market-player-name"><PlayerAvatar player={player} className="player-initials" /><span><strong>{player.name}</strong><small className="club-line"><ClubLogo src={player.clubLogo} name={player.club} />{player.club}</small></span></span><span className="position-tag">{player.position}</span><span className="player-price">{money(player.price)}</span><span className={`movement ${movement >= 0 ? "rise" : "fall"}`}>{movement >= 0 ? "↑" : "↓"} {Math.abs(movement).toFixed(1)}m</span><button className="queue-transfer" type="button" onClick={() => toggleTransfer(player.id)}>{queued ? "Queued" : "Add"}</button></div>; })}</div></section>
    </main>
    <nav className="bottom-nav" aria-label="Mobile navigation"><Link href="/">⌂<small>Home</small></Link><Link href="/squad">♙<small>Squad</small></Link><Link className="active" href="/transfers">⇄<small>Transfers</small></Link><Link href="/leagues">♜<small>Leagues</small></Link></nav>
  </div>;
}
