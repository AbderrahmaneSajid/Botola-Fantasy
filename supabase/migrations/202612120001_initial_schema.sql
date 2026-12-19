create extension if not exists pgcrypto;

create table public.clubs (
  id text primary key,
  name text not null unique,
  short_name text not null unique,
  created_at timestamptz not null default now()
);

create table public.players (
  id bigint primary key,
  club_id text not null references public.clubs(id) on update cascade,
  name text not null,
  position text not null check (position in ('GK', 'DEF', 'MID', 'FWD')),
  initials text not null,
  initial_price_dh bigint not null check (initial_price_dh >= 2000000),
  current_price_dh bigint not null check (current_price_dh >= 2000000 and current_price_dh <= 20000000),
  status text not null default 'available' check (status in ('available', 'injured', 'suspended', 'unavailable')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.seasons (
  id bigint primary key,
  name text not null unique,
  starts_on date,
  ends_on date,
  is_current boolean not null default false
);

create table public.gameweeks (
  id bigint primary key,
  season_id bigint not null references public.seasons(id) on delete cascade,
  number smallint not null check (number > 0),
  deadline_at timestamptz,
  status text not null default 'open' check (status in ('draft', 'open', 'locked', 'scoring', 'complete')),
  unique (season_id, number)
);

create table public.fixtures (
  id bigint primary key,
  gameweek_id bigint references public.gameweeks(id) on delete set null,
  home_club_id text not null references public.clubs(id),
  away_club_id text not null references public.clubs(id),
  kickoff_at timestamptz,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'finished', 'postponed', 'cancelled')),
  home_score smallint,
  away_score smallint,
  updated_at timestamptz not null default now(),
  check (home_club_id <> away_club_id)
);

create table public.player_match_stats (
  fixture_id bigint not null references public.fixtures(id) on delete cascade,
  player_id bigint not null references public.players(id) on delete cascade,
  minutes smallint not null default 0 check (minutes >= 0),
  goals smallint not null default 0 check (goals >= 0),
  assists smallint not null default 0 check (assists >= 0),
  bonus_points smallint not null default 0 check (bonus_points >= 0),
  yellow_cards smallint not null default 0 check (yellow_cards >= 0),
  red_cards smallint not null default 0 check (red_cards >= 0),
  own_goals smallint not null default 0 check (own_goals >= 0),
  clean_sheet boolean not null default false,
  saves smallint not null default 0 check (saves >= 0),
  penalties_saved smallint not null default 0 check (penalties_saved >= 0),
  goals_conceded smallint not null default 0 check (goals_conceded >= 0),
  fantasy_points smallint,
  updated_at timestamptz not null default now(),
  primary key (fixture_id, player_id)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  manager_name text not null default 'Manager',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.fantasy_teams (
  id uuid primary key default gen_random_uuid(),
  manager_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default 'My Botola XI',
  budget_dh bigint not null default 100000000 check (budget_dh = 100000000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.squad_players (
  team_id uuid not null references public.fantasy_teams(id) on delete cascade,
  player_id bigint not null references public.players(id),
  purchase_price_dh bigint not null check (purchase_price_dh >= 2000000),
  acquired_at timestamptz not null default now(),
  primary key (team_id, player_id)
);

create table public.gameweek_lineups (
  team_id uuid not null references public.fantasy_teams(id) on delete cascade,
  gameweek_id bigint not null references public.gameweeks(id) on delete cascade,
  formation text not null default '3-4-3',
  starter_ids bigint[] not null default '{}',
  bench_order bigint[] not null default '{}',
  captain_id bigint references public.players(id),
  vice_captain_id bigint references public.players(id),
  updated_at timestamptz not null default now(),
  primary key (team_id, gameweek_id)
);

create table public.transfers (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.fantasy_teams(id) on delete cascade,
  gameweek_id bigint not null references public.gameweeks(id),
  player_out_id bigint references public.players(id),
  player_in_id bigint references public.players(id),
  cost_points smallint not null default 0 check (cost_points >= 0),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique,
  is_public boolean not null default false,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.league_members (
  league_id uuid not null references public.leagues(id) on delete cascade,
  manager_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (league_id, manager_id)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, manager_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'manager_name', ''), 'Manager'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.get_my_squad()
returns table (player_id bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select sp.player_id
  from public.squad_players sp
  join public.fantasy_teams ft on ft.id = sp.team_id
  where ft.manager_id = (select auth.uid())
  order by sp.player_id;
$$;

create or replace function public.save_squad(p_player_ids bigint[], p_gameweek_id bigint default null)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_team_id uuid;
  v_player_count integer;
  v_goalkeepers integer;
  v_defenders integer;
  v_midfielders integer;
  v_forwards integer;
  v_total_value bigint;
begin
  if v_user_id is null then
    raise exception 'You must be signed in to save a squad';
  end if;

  if coalesce(array_length(p_player_ids, 1), 0) <> 15 then
    raise exception 'A squad must contain exactly 15 players';
  end if;

  if (select count(distinct player_id) from unnest(p_player_ids) as player_id) <> 15 then
    raise exception 'A squad cannot contain duplicate players';
  end if;

  select count(*),
    count(*) filter (where position = 'GK'),
    count(*) filter (where position = 'DEF'),
    count(*) filter (where position = 'MID'),
    count(*) filter (where position = 'FWD'),
    coalesce(sum(current_price_dh), 0)
  into v_player_count, v_goalkeepers, v_defenders, v_midfielders, v_forwards, v_total_value
  from public.players
  where id = any(p_player_ids) and is_active = true;

  if v_player_count <> 15 or v_goalkeepers <> 2 or v_defenders <> 5 or v_midfielders <> 5 or v_forwards <> 3 then
    raise exception 'Squad positions are invalid';
  end if;

  if v_total_value > 100000000 then
    raise exception 'Squad exceeds the 100m budget';
  end if;

  if exists (
    select 1
    from public.players
    where id = any(p_player_ids)
    group by club_id
    having count(*) > 3
  ) then
    raise exception 'A squad cannot contain more than 3 players from one club';
  end if;

  insert into public.fantasy_teams (manager_id)
  values (v_user_id)
  on conflict (manager_id) do update set updated_at = now()
  returning id into v_team_id;

  delete from public.squad_players where team_id = v_team_id;

  insert into public.squad_players (team_id, player_id, purchase_price_dh)
  select v_team_id, p.id, p.current_price_dh
  from public.players p
  where p.id = any(p_player_ids);

  return jsonb_build_object('team_id', v_team_id, 'player_count', 15, 'gameweek_id', p_gameweek_id);
end;
$$;

alter table public.clubs enable row level security;
alter table public.players enable row level security;
alter table public.seasons enable row level security;
alter table public.gameweeks enable row level security;
alter table public.fixtures enable row level security;
alter table public.player_match_stats enable row level security;
alter table public.profiles enable row level security;
alter table public.fantasy_teams enable row level security;
alter table public.squad_players enable row level security;
alter table public.gameweek_lineups enable row level security;
alter table public.transfers enable row level security;
alter table public.leagues enable row level security;
alter table public.league_members enable row level security;

create policy "public can read clubs" on public.clubs for select to anon, authenticated using (true);
create policy "public can read active players" on public.players for select to anon, authenticated using (is_active = true);
create policy "public can read seasons" on public.seasons for select to anon, authenticated using (true);
create policy "public can read gameweeks" on public.gameweeks for select to anon, authenticated using (true);
create policy "public can read fixtures" on public.fixtures for select to anon, authenticated using (true);
create policy "public can read match stats" on public.player_match_stats for select to anon, authenticated using (true);

create policy "managers can read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "managers can update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "managers can read own team" on public.fantasy_teams for select to authenticated using (manager_id = (select auth.uid()));
create policy "managers can insert own team" on public.fantasy_teams for insert to authenticated with check (manager_id = (select auth.uid()));
create policy "managers can update own team" on public.fantasy_teams for update to authenticated using (manager_id = (select auth.uid())) with check (manager_id = (select auth.uid()));

create policy "managers can read own squad" on public.squad_players for select to authenticated using (exists (select 1 from public.fantasy_teams ft where ft.id = squad_players.team_id and ft.manager_id = (select auth.uid())));
create policy "managers can read own lineups" on public.gameweek_lineups for select to authenticated using (exists (select 1 from public.fantasy_teams ft where ft.id = gameweek_lineups.team_id and ft.manager_id = (select auth.uid())));
create policy "managers can read own transfers" on public.transfers for select to authenticated using (exists (select 1 from public.fantasy_teams ft where ft.id = transfers.team_id and ft.manager_id = (select auth.uid())));

create policy "members can read leagues" on public.leagues for select to authenticated using (is_public = true or created_by = (select auth.uid()) or exists (select 1 from public.league_members lm where lm.league_id = leagues.id and lm.manager_id = (select auth.uid())));
create policy "managers can create leagues" on public.leagues for insert to authenticated with check (created_by = (select auth.uid()));
create policy "members can read memberships" on public.league_members for select to authenticated using (manager_id = (select auth.uid()) or exists (select 1 from public.leagues l where l.id = league_members.league_id and l.created_by = (select auth.uid())));
create policy "managers can join leagues" on public.league_members for insert to authenticated with check (manager_id = (select auth.uid()));

grant select on public.clubs, public.players, public.seasons, public.gameweeks, public.fixtures, public.player_match_stats to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.fantasy_teams to authenticated;
grant select on public.squad_players, public.gameweek_lineups, public.transfers, public.leagues, public.league_members to authenticated;
grant insert on public.leagues, public.league_members to authenticated;
grant execute on function public.get_my_squad() to authenticated;
grant execute on function public.save_squad(bigint[], bigint) to authenticated;
