-- =====================================================================
-- Base de données de l'application de coaching (Supabase, plan gratuit)
-- À coller UNE FOIS dans Supabase > SQL Editor > New query > Run.
-- Le premier compte créé devient le COACH. Tous les suivants doivent
-- avoir un code d'invitation créé par le coach.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  role text not null check (role in ('coach','athlete')),
  created_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  color text not null default '#ff5a1f',
  created_at timestamptz not null default now()
);

create table if not exists public.program_members (
  program_id uuid not null references public.programs on delete cascade,
  athlete_id uuid not null references public.profiles on delete cascade,
  primary key (program_id, athlete_id)
);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null default '',
  program_id uuid references public.programs on delete set null,
  used_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs on delete cascade,
  day date not null,
  title text not null default '',
  notes text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists sessions_day on public.sessions (program_id, day);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions on delete cascade,
  position int not null default 0,
  kind text not null default 'force',
  title text not null default '',
  content text not null default '',
  lift text not null default '',
  score_type text not null default 'aucun',
  created_at timestamptz not null default now()
);
create index if not exists blocks_session on public.blocks (session_id);

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  block_id uuid not null references public.blocks on delete cascade,
  athlete_id uuid not null references public.profiles on delete cascade,
  score text not null default '',
  notes text not null default '',
  rpe int,
  video_path text,
  video_link text not null default '',
  reviewed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (block_id, athlete_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null references public.results on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null,
  seen boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles on delete cascade,
  lift text not null,
  kg numeric not null,
  day date not null default current_date,
  created_at timestamptz not null default now()
);

-- ---------- Fonctions utilitaires ----------
create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'coach');
$$;

create or replace function public.in_program(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.program_members where program_id = p and athlete_id = auth.uid());
$$;

create or replace function public.can_see_block(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.blocks bl join public.sessions s on s.id = bl.session_id
    where bl.id = b and s.published and public.in_program(s.program_id)
  );
$$;

-- ---------- Création de compte : coach (1er) ou athlète avec code ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'invite', '')));
  v_name text := trim(coalesce(new.raw_user_meta_data->>'full_name', ''));
  v_inv public.invites;
begin
  if not exists (select 1 from public.profiles where role = 'coach') then
    insert into public.profiles (id, full_name, role) values (new.id, v_name, 'coach');
  else
    select * into v_inv from public.invites where code = v_code and used_by is null for update;
    if not found then
      raise exception 'Code d''invitation invalide ou déjà utilisé';
    end if;
    insert into public.profiles (id, full_name, role) values (new.id, v_name, 'athlete');
    update public.invites set used_by = new.id where id = v_inv.id;
    if v_inv.program_id is not null then
      insert into public.program_members (program_id, athlete_id) values (v_inv.program_id, new.id)
      on conflict do nothing;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Droits d'accès API (les règles RLS ci-dessous filtrent ensuite) ----------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- ---------- Sécurité (RLS) ----------
alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.program_members enable row level security;
alter table public.invites enable row level security;
alter table public.sessions enable row level security;
alter table public.blocks enable row level security;
alter table public.results enable row level security;
alter table public.comments enable row level security;
alter table public.messages enable row level security;
alter table public.records enable row level security;

-- profils : lisibles par les membres connectés (noms pour le classement),
-- chacun ne peut modifier que son nom (jamais son rôle).
create policy profiles_select on public.profiles for select to authenticated using (true);
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid() or public.is_coach());
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

create policy programs_select on public.programs for select to authenticated using (public.is_coach() or public.in_program(id));
create policy programs_coach on public.programs for all to authenticated using (public.is_coach()) with check (public.is_coach());

create policy members_select on public.program_members for select to authenticated using (public.is_coach() or athlete_id = auth.uid());
create policy members_coach on public.program_members for all to authenticated using (public.is_coach()) with check (public.is_coach());

create policy invites_coach on public.invites for all to authenticated using (public.is_coach()) with check (public.is_coach());

create policy sessions_select on public.sessions for select to authenticated using (public.is_coach() or (published and public.in_program(program_id)));
create policy sessions_coach on public.sessions for all to authenticated using (public.is_coach()) with check (public.is_coach());

create policy blocks_select on public.blocks for select to authenticated using (public.is_coach() or public.can_see_block(id));
create policy blocks_coach on public.blocks for all to authenticated using (public.is_coach()) with check (public.is_coach());

create policy results_select on public.results for select to authenticated
  using (public.is_coach() or athlete_id = auth.uid() or public.can_see_block(block_id));
create policy results_insert on public.results for insert to authenticated
  with check (athlete_id = auth.uid() and public.can_see_block(block_id));
create policy results_update on public.results for update to authenticated
  using (athlete_id = auth.uid() or public.is_coach());
create policy results_delete on public.results for delete to authenticated
  using (athlete_id = auth.uid() or public.is_coach());

create policy comments_select on public.comments for select to authenticated
  using (public.is_coach() or exists (select 1 from public.results r where r.id = result_id and r.athlete_id = auth.uid()));
create policy comments_insert on public.comments for insert to authenticated
  with check (author_id = auth.uid() and (public.is_coach() or exists (select 1 from public.results r where r.id = result_id and r.athlete_id = auth.uid())));
create policy comments_delete on public.comments for delete to authenticated using (author_id = auth.uid() or public.is_coach());

create policy messages_select on public.messages for select to authenticated using (public.is_coach() or athlete_id = auth.uid());
create policy messages_insert on public.messages for insert to authenticated
  with check (author_id = auth.uid() and (public.is_coach() or athlete_id = auth.uid()));
create policy messages_update on public.messages for update to authenticated using (public.is_coach() or athlete_id = auth.uid());
revoke update on public.messages from authenticated;
grant update (seen) on public.messages to authenticated;

create policy records_select on public.records for select to authenticated using (public.is_coach() or athlete_id = auth.uid());
create policy records_write on public.records for all to authenticated
  using (public.is_coach() or athlete_id = auth.uid()) with check (public.is_coach() or athlete_id = auth.uid());

-- ---------- Vidéos (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('videos', 'videos', false, 52428800)
on conflict (id) do nothing;

create policy videos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy videos_select on storage.objects for select to authenticated
  using (bucket_id = 'videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_coach()));
create policy videos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_coach()));
