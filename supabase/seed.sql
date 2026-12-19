insert into public.clubs (id, name, short_name) values
  ('rs-berkane', 'RS Berkane', 'RSB'),
  ('wydad-ac', 'Wydad AC', 'WAC'),
  ('as-far', 'AS FAR', 'FAR'),
  ('raja-ca', 'Raja CA', 'RCA'),
  ('fus-rabat', 'FUS Rabat', 'FUS'),
  ('mouloudia-oujda', 'Mouloudia Oujda', 'MCO')
on conflict (id) do update set name = excluded.name, short_name = excluded.short_name;

insert into public.players (id, club_id, name, position, initials, initial_price_dh, current_price_dh)
values
  (1, 'rs-berkane', 'Youssef El Fahli', 'FWD', 'YF', 9500000, 9500000),
  (2, 'wydad-ac', 'Ayoub El Kaabi', 'FWD', 'AK', 9000000, 9000000),
  (3, 'as-far', 'Hamza Igamane', 'FWD', 'HI', 8000000, 8000000),
  (4, 'wydad-ac', 'Yahya Jabrane', 'MID', 'YJ', 8500000, 8500000),
  (5, 'as-far', 'Mohamed Rabie Hrimat', 'MID', 'RH', 8000000, 8000000),
  (6, 'raja-ca', 'Oussama Targhalline', 'MID', 'OT', 7000000, 7000000),
  (7, 'wydad-ac', 'Achraf Dari', 'DEF', 'AD', 6000000, 6000000),
  (8, 'raja-ca', 'Abdelmoumene Boutouil', 'DEF', 'AB', 5500000, 5500000),
  (9, 'as-far', 'Mehdi Benabid', 'GK', 'MB', 4500000, 4500000),
  (10, 'fus-rabat', 'Amine El Khabchi', 'GK', 'AK', 4000000, 4000000),
  (11, 'rs-berkane', 'Ismail Mokadem', 'DEF', 'IM', 5500000, 5500000),
  (12, 'mouloudia-oujda', 'Zakaria Hadraf', 'DEF', 'ZH', 4500000, 4500000),
  (13, 'fus-rabat', 'Yassine Jarmouni', 'DEF', 'YJ', 4500000, 4500000),
  (14, 'fus-rabat', 'Anas El Haddaoui', 'MID', 'AH', 6000000, 6000000),
  (15, 'mouloudia-oujda', 'Hamza El Moussaoui', 'MID', 'HE', 6500000, 6500000)
on conflict (id) do update set
  club_id = excluded.club_id,
  name = excluded.name,
  position = excluded.position,
  initials = excluded.initials,
  initial_price_dh = excluded.initial_price_dh,
  current_price_dh = excluded.current_price_dh;

insert into public.seasons (id, name, starts_on, ends_on, is_current)
values (1, '2026/27', '2026-09-01', '2027-06-30', true)
on conflict (id) do update set name = excluded.name, is_current = excluded.is_current;

insert into public.gameweeks (id, season_id, number, deadline_at, status)
values (1, 1, 1, '2026-09-19T19:45:00+01:00', 'open')
on conflict (id) do update set deadline_at = excluded.deadline_at, status = excluded.status;
