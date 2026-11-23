-- ScrimHub schema for Supabase.
-- Run in the Supabase SQL editor (or `supabase db push`) on a fresh project.

create extension if not exists "pgcrypto";

-- ───────────────────────── Tables ─────────────────────────

create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  display_name     text not null check (char_length(display_name) between 2 and 24),
  riot_id          text not null unique,
  rank             text not null,
  rank_tier        smallint check (rank_tier between 1 and 3),
  region           text not null,
  roles            text[] not null default '{}',
  agents           text[] not null default '{}',
  availability     jsonb not null default '{"days":[],"from":"19:00","to":"23:00","timezone":"UTC"}',
  bio              text not null default '',
  looking_for_team boolean not null default true,
  hue              smallint not null default (floor(random() * 360)),
  stats            jsonb not null default '{"winRate":50,"kd":1,"hsPercent":20,"acs":200}',
  created_at       timestamptz not null default now()
);

create table public.teams (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 3 and 32),
  tag         text not null unique check (tag ~ '^[A-Z0-9]{2,5}$'),
  region      text not null,
  description text not null default '',
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  recruiting  boolean not null default true,
  open_roles  text[] not null default '{}',
  min_rank    text not null default 'Iron',
  wins        int not null default 0,
  losses      int not null default 0,
  hue         smallint not null default (floor(random() * 360)),
  created_at  timestamptz not null default now()
);

create table public.team_members (
  team_id    uuid not null references public.teams (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  role       text not null,
  is_captain boolean not null default false,
  joined_at  timestamptz not null default now(),
  primary key (team_id, profile_id)
);

create table public.invitations (
  id         uuid primary key default gen_random_uuid(),
  team_id    uuid not null references public.teams (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  kind       text not null check (kind in ('invite', 'application')),
  role       text not null,
  message    text not null default '',
  status     text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);
create unique index invitations_one_pending
  on public.invitations (team_id, profile_id) where status = 'pending';

create table public.scrims (
  id               uuid primary key default gen_random_uuid(),
  team_id          uuid not null references public.teams (id) on delete cascade,
  created_by       uuid not null references public.profiles (id) on delete cascade,
  scheduled_at     timestamptz not null,
  format           text not null,
  maps             text[] not null default '{}',
  region           text not null,
  min_rank         text not null,
  max_rank         text not null,
  notes            text not null default '',
  status           text not null default 'open' check (status in ('open', 'scheduled', 'completed', 'cancelled')),
  opponent_team_id uuid references public.teams (id) on delete set null,
  created_at       timestamptz not null default now()
);

create table public.scrim_requests (
  id         uuid primary key default gen_random_uuid(),
  scrim_id   uuid not null references public.scrims (id) on delete cascade,
  team_id    uuid not null references public.teams (id) on delete cascade,
  message    text not null default '',
  status     text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);
create unique index scrim_requests_one_pending
  on public.scrim_requests (scrim_id, team_id) where status = 'pending';

create table public.activity (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null,
  actor_id   uuid not null references public.profiles (id) on delete cascade,
  team_id    uuid references public.teams (id) on delete cascade,
  text       text not null,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Helpers ─────────────────────────

create or replace function public.is_team_captain(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from teams where id = t and owner_id = auth.uid())
      or exists (select 1 from team_members where team_id = t and profile_id = auth.uid() and is_captain);
$$;

-- Create a profile automatically from sign-up metadata (works with email confirmation on).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := new.raw_user_meta_data;
begin
  if m ? 'riot_id' then
    insert into profiles (id, display_name, riot_id, rank, rank_tier, region, roles, agents, availability, bio, looking_for_team)
    values (
      new.id,
      m->>'display_name',
      m->>'riot_id',
      coalesce(m->>'rank', 'Iron'),
      nullif(m->>'rank_tier', '')::smallint,
      coalesce(m->>'region', 'NA'),
      coalesce(array(select jsonb_array_elements_text(m->'roles')), '{}'),
      coalesce(array(select jsonb_array_elements_text(m->'agents')), '{}'),
      coalesce(m->'availability', '{"days":[],"from":"19:00","to":"23:00","timezone":"UTC"}'),
      coalesce(m->>'bio', ''),
      true
    )
    on conflict (id) do nothing;
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Accept / decline a team invitation or application atomically.
create or replace function public.respond_invitation(inv_id uuid, accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare inv invitations;
begin
  select * into inv from invitations where id = inv_id and status = 'pending' for update;
  if not found then raise exception 'Invitation is no longer pending'; end if;

  if inv.kind = 'invite' and inv.profile_id <> auth.uid() then
    raise exception 'Not your invitation';
  elsif inv.kind = 'application' and not is_team_captain(inv.team_id) then
    raise exception 'Only team captains can review applications';
  end if;

  update invitations set status = case when accept then 'accepted' else 'declined' end where id = inv_id;

  if accept then
    if (select count(*) from team_members where team_id = inv.team_id) >= 7 then
      raise exception 'Roster is full';
    end if;
    insert into team_members (team_id, profile_id, role) values (inv.team_id, inv.profile_id, inv.role)
      on conflict do nothing;
    update teams set open_roles = array_remove(open_roles, inv.role) where id = inv.team_id;
    update profiles set looking_for_team = false where id = inv.profile_id;
    insert into activity (kind, actor_id, team_id, text)
      select 'member_joined', inv.profile_id, inv.team_id,
             p.display_name || ' joined ' || t.name || ' as ' || inv.role
      from profiles p, teams t where p.id = inv.profile_id and t.id = inv.team_id;
  end if;
end $$;

-- Accept / decline a scrim request; accepting schedules the scrim and declines the rest.
create or replace function public.respond_scrim_request(req_id uuid, accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare req scrim_requests; s scrims;
begin
  select * into req from scrim_requests where id = req_id and status = 'pending' for update;
  if not found then raise exception 'Request is no longer pending'; end if;
  select * into s from scrims where id = req.scrim_id for update;
  if not is_team_captain(s.team_id) then raise exception 'Only the host captain can respond'; end if;

  update scrim_requests set status = case when accept then 'accepted' else 'declined' end where id = req_id;

  if accept then
    update scrims set status = 'scheduled', opponent_team_id = req.team_id where id = s.id;
    update scrim_requests set status = 'declined'
      where scrim_id = s.id and id <> req_id and status = 'pending';
    insert into activity (kind, actor_id, team_id, text)
      select 'scrim_scheduled', auth.uid(), s.team_id, h.name || ' locked in a ' || s.format || ' vs ' || o.name
      from teams h, teams o where h.id = s.team_id and o.id = req.team_id;
  end if;
end $$;

-- ───────────────────────── Row Level Security ─────────────────────────

alter table public.profiles       enable row level security;
alter table public.teams          enable row level security;
alter table public.team_members   enable row level security;
alter table public.invitations    enable row level security;
alter table public.scrims         enable row level security;
alter table public.scrim_requests enable row level security;
alter table public.activity       enable row level security;

-- Profiles: public directory, self-managed
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "profiles insert self" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update self" on public.profiles for update to authenticated using (id = auth.uid());

-- Teams
create policy "teams readable" on public.teams for select to authenticated using (true);
create policy "teams create" on public.teams for insert to authenticated with check (owner_id = auth.uid());
create policy "teams update by captain" on public.teams for update to authenticated using (is_team_captain(id));
create policy "teams delete by owner" on public.teams for delete to authenticated using (owner_id = auth.uid());

-- Roster
create policy "members readable" on public.team_members for select to authenticated using (true);
create policy "members add by captain" on public.team_members for insert to authenticated with check (is_team_captain(team_id));
create policy "members edit by captain" on public.team_members for update to authenticated using (is_team_captain(team_id));
create policy "members remove by captain or self" on public.team_members for delete to authenticated
  using (
    (is_team_captain(team_id) or profile_id = auth.uid())
    and profile_id <> (select owner_id from public.teams where id = team_id)
  );

-- Invitations: visible to the player and the team's captains
create policy "invitations visible to parties" on public.invitations for select to authenticated
  using (profile_id = auth.uid() or is_team_captain(team_id));
create policy "invitations create" on public.invitations for insert to authenticated
  with check ((kind = 'invite' and is_team_captain(team_id)) or (kind = 'application' and profile_id = auth.uid()));
create policy "invitations withdraw" on public.invitations for delete to authenticated
  using ((kind = 'invite' and is_team_captain(team_id)) or (kind = 'application' and profile_id = auth.uid()));

-- Scrims
create policy "scrims readable" on public.scrims for select to authenticated using (true);
create policy "scrims create by captain" on public.scrims for insert to authenticated
  with check (created_by = auth.uid() and is_team_captain(team_id));
create policy "scrims update by captain" on public.scrims for update to authenticated using (is_team_captain(team_id));

-- Scrim requests: visible to requesting and hosting captains
create policy "scrim requests visible to parties" on public.scrim_requests for select to authenticated
  using (is_team_captain(team_id) or is_team_captain((select team_id from scrims where id = scrim_id)));
create policy "scrim requests create" on public.scrim_requests for insert to authenticated
  with check (is_team_captain(team_id));

-- Activity feed
create policy "activity readable" on public.activity for select to authenticated using (true);
create policy "activity insert self" on public.activity for insert to authenticated with check (actor_id = auth.uid());

-- ───────────────────────── Column-level write access ─────────────────────────
-- RLS decides *which rows* a user may change; these grants decide *which columns*.
-- Ownership, records, stats and scrim pairings only change through the RPCs above.

revoke update on public.profiles, public.teams, public.team_members, public.scrims,
  public.invitations, public.scrim_requests, public.activity from authenticated, anon;

grant update (display_name, riot_id, rank, rank_tier, region, roles, agents, availability, bio, looking_for_team)
  on public.profiles to authenticated;
grant update (name, tag, region, description, recruiting, open_roles, min_rank) on public.teams to authenticated;
grant update (role, is_captain) on public.team_members to authenticated;
grant update (status) on public.scrims to authenticated;

-- Captains may only cancel or complete a scrim directly; scheduling goes through respond_scrim_request.
drop policy "scrims update by captain" on public.scrims;
create policy "scrims update by captain" on public.scrims for update to authenticated
  using (is_team_captain(team_id))
  with check (status in ('cancelled', 'completed'));
