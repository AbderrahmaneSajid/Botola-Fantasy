"use client";

import Link from "next/link";
import { useState } from "react";

const standings = [
  ["Hamza FC", 72],
  ["Atlas Lions", 68],
  ["Casa Football Club", 54],
  ["Abderrahmane XI", 54],
  ["Rabat Rovers", 49],
  ["Green Eagles", 43],
  ["Marrakech Stars", 38],
  ["North Africans", 31],
] as const;

export default function LeaguesPage() {
  const [leagueName, setLeagueName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [message, setMessage] = useState("");

  function createLeague(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!leagueName.trim()) return setMessage("Enter a name for your league.");
    setMessage(`${leagueName.trim()} created. Invite code: BOTOLA26.`);
    setLeagueName("");
  }

  function joinLeague(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(joinCode.trim() ? `Join request sent for code ${joinCode.trim().toUpperCase()}.` : "Enter a league code.");
    setJoinCode("");
  }

  return <div className="app-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>Botola <b>Fantasy</b></span></Link><nav className="main-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="/squad">My squad</Link><Link href="/transfers">Transfers</Link><Link className="active" href="/leagues">Leagues</Link></nav><div className="profile"><span className="notification">2</span><span className="avatar">AB</span><span className="profile-name">Abderrahmane</span><span className="chevron">⌄</span></div></header>
    <main className="content leagues-page">
      <section className="welcome"><div><p className="eyebrow">Competition hub · Gameweek 01</p><h1>Play with your <span>people.</span></h1><p className="welcome-copy">Compare your points with friends, family, and the wider Botola Fantasy community.</p></div><div className="squad-summary"><strong>4<small>th place</small></strong><span>Casa Football Club · 8 managers</span></div></section>
      <div className="league-layout"><section className="card league-table"><div className="card-head"><div><p className="label">Private league</p><h2>Casa Football Club</h2></div><span className="market-count">8 managers</span></div><div className="standings-head"><span>#</span><span>Manager</span><span>GW</span><span>Total</span></div>{standings.map(([manager, points], index) => <div className={`standing-row${manager === "Abderrahmane XI" ? " current" : ""}`} key={manager}><span className="standing-rank">{index + 1}</span><span className="standing-manager"><span className="league-avatar">{manager[0]}</span><strong>{manager}</strong></span><span>{index === 0 ? 72 : index === 1 ? 68 : index === 2 || index === 3 ? 54 : 45}</span><strong>{points}</strong></div>)}</section><aside className="league-actions"><section className="card action-card"><p className="label">Start a competition</p><h2>Create a private league</h2><p>Invite friends with a simple league code.</p><form onSubmit={createLeague}><input aria-label="League name" placeholder="League name" value={leagueName} onChange={(event) => setLeagueName(event.target.value)} /><button type="submit">Create league</button></form></section><section className="card action-card"><p className="label">Have an invite?</p><h2>Join a league</h2><p>Enter the code shared by your league admin.</p><form onSubmit={joinLeague}><input aria-label="League code" placeholder="e.g. CASA26" value={joinCode} onChange={(event) => setJoinCode(event.target.value)} /><button type="submit">Join league</button></form></section>{message && <p className="league-message">{message}</p>}</aside></div>
    </main>
    <nav className="bottom-nav" aria-label="Mobile navigation"><Link href="/">⌂<small>Home</small></Link><Link href="/squad">♙<small>Squad</small></Link><Link href="/transfers">⇄<small>Transfers</small></Link><Link className="active" href="/leagues">♜<small>Leagues</small></Link></nav>
  </div>;
}
