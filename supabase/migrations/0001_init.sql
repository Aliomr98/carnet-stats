create table profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  firstname   text,
  lastname    text,
  email       text not null unique,
  avatar_url  text,
  role        text not null default 'player',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint role_valide check (role in ('coach', 'player'))
);

create table matchs (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  played_on   date        not null,
  opponent    text        not null,

  constraint opponent_non_vide check (length(trim(opponent)) > 0)
);

create table stats (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  player_id   uuid    not null references profiles (id) on delete cascade,
  match_id    bigint  not null references matchs (id)   on delete cascade,

  points      integer not null default 0,
  rebounds    integer not null default 0,
  assists     integer not null default 0,

  constraint une_ligne_par_joueur_et_par_match unique (player_id, match_id),
  constraint stats_positives check (points >= 0 and rebounds >= 0 and assists >= 0)
);
