"use client";

import Link from "next/link";
import { useState } from "react";

type Fixture = { home: string; away: string; date: string; time: string; status?: string; tone?: string };
const weeks: Record<number, Fixture[]> = {
  1: [
    { home: "Wydad", away: "FUS Rabat", date: "Sat 20 Sep", time: "20:00" },
    { home: "Raja", away: "Mouloudia Oujda", date: "Sun 21 Sep", time: "18:00" },
    { home: "AS FAR", away: "MAS Fès", date: "Sat 20 Sep", time: "18:00" },
    { home: "RS Berkane", away: "HUSA", date: "Sun 21 Sep", time: "20:30" },
  ],
  2: [
    { home: "MAS Fès", away: "Wydad", date: "Sat 27 Sep", time: "18:00" },
    { home: "FUS Rabat", away: "Raja", date: "Sun 28 Sep", time: "20:00" },
    { home: "HUSA", away: "AS FAR", date: "Sun 28 Sep", time: "18:00" },
  ],
  3: [
    { home: "Raja", away: "RS Berkane", date: "Sat 4 Oct", time: "20:00" },
    { home: "Wydad", away: "AS FAR", date: "Sun 5 Oct", time: "18:00" },
  ],
};

function initials(team: string) {
  return team.split(" ").map((part) => part[0]).join("").slice(0, 3).toUpperCase();
}

export default function FixturesPage() {
  const [week, setWeek] = useState(1);
  const fixtures = weeks[week];

  return <div className="app-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>Botola <b>Fantasy</b></span></Link><nav className="main-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="/squad">My squad</Link><Link href="/transfers">Transfers</Link><Link href="/leagues">Leagues</Link></nav><div className="profile"><span className="notification">2</span><span className="avatar">AB</span><span className="profile-name">Abderrahmane</span><span className="chevron">⌄</span></div></header>
    <main className="content fixtures-page">
      <section className="welcome"><div><p className="eyebrow">Botola Fantasy · match calendar</p><h1>Plan your <span>gameweeks.</span></h1><p className="welcome-copy">Review upcoming fixtures before setting your captain and starting XI.</p></div><div className="deadline"><span className="deadline-icon">◷</span><div><small>Gameweek deadline</small><strong>Fri 19 Sep · 19:45</strong></div></div></section>
      <section className="card week-picker"><div><p className="label">Fixture calendar</p><h2>Botola Pro schedule</h2></div><div className="week-tabs">{[1, 2, 3].map((value) => <button className={week === value ? "active" : ""} key={value} type="button" onClick={() => setWeek(value)}>GW {String(value).padStart(2, "0")}</button>)}</div></section>
      <section className="fixture-grid">{fixtures.map((fixture) => <article className="card fixture-card" key={`${fixture.home}-${fixture.away}`}><div className="fixture-date"><span>{fixture.date}</span><strong>{fixture.time}</strong></div><div className="fixture-teams"><div><span className="fixture-crest">{initials(fixture.home)}</span><strong>{fixture.home}</strong></div><span className="fixture-vs">vs</span><div className="fixture-away"><strong>{fixture.away}</strong><span className="fixture-crest green-alt">{initials(fixture.away)}</span></div></div><div className="fixture-note">{fixture.status ?? "Upcoming"}<span>·</span> Lineups lock 15 min before kick-off</div></article>)}</section>
    </main>
    <nav className="bottom-nav" aria-label="Mobile navigation"><Link href="/">⌂<small>Home</small></Link><Link href="/squad">♙<small>Squad</small></Link><Link href="/transfers">⇄<small>Transfers</small></Link><Link href="/leagues">♜<small>Leagues</small></Link></nav>
  </div>;
}
