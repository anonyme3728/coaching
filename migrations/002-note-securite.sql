-- Migration 002 : note du coach par bloc, suppression RPE/classement, sécurité renforcée.
-- (Déjà incluse dans supabase.sql pour une installation neuve.)

-- Note du coach sous chaque bloc ; RPE supprimé
alter table public.blocks add column if not exists note text not null default '';
alter table public.results drop column if exists rpe;

-- Limites de taille (anti-abus)
alter table public.profiles drop constraint if exists profiles_len;
alter table public.profiles add constraint profiles_len check (char_length(full_name) <= 100);
alter table public.blocks drop constraint if exists blocks_len;
alter table public.blocks add constraint blocks_len check (char_length(title) <= 200 and char_length(content) <= 10000 and char_length(note) <= 4000);
alter table public.results drop constraint if exists results_len;
alter table public.results add constraint results_len check (char_length(score) <= 50 and char_length(notes) <= 4000 and char_length(video_link) <= 500 and (video_link = '' or video_link ~* '^https?://'));
alter table public.comments drop constraint if exists comments_len;
alter table public.comments add constraint comments_len check (char_length(body) between 1 and 4000);
alter table public.messages drop constraint if exists messages_len;
alter table public.messages add constraint messages_len check (char_length(body) between 1 and 4000);
alter table public.records drop constraint if exists records_chk;
alter table public.records add constraint records_chk check (kg > 0 and kg < 1000 and char_length(lift) <= 60);
alter table public.invites drop constraint if exists invites_len;
alter table public.invites add constraint invites_len check (char_length(code) between 6 and 20 and char_length(label) <= 100);

-- Profils : un athlète ne voit que lui-même et le coach
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or role = 'coach' or public.is_coach());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_coach()) with check (id = auth.uid() or public.is_coach());

-- Résultats : plus de classement, un athlète ne voit que les siens
drop policy if exists results_select on public.results;
create policy results_select on public.results for select to authenticated
  using (public.is_coach() or athlete_id = auth.uid());
drop policy if exists results_update on public.results;
create policy results_update on public.results for update to authenticated
  using (athlete_id = auth.uid() or public.is_coach())
  with check (public.is_coach() or (athlete_id = auth.uid() and public.can_see_block(block_id)));

-- Messages : impossible de déplacer un message vers une autre conversation
drop policy if exists messages_update on public.messages;
create policy messages_update on public.messages for update to authenticated
  using (public.is_coach() or athlete_id = auth.uid()) with check (public.is_coach() or athlete_id = auth.uid());

-- Aucun accès pour les visiteurs non connectés (rôle anon)
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
revoke execute on all functions in schema public from anon, public;
alter default privileges in schema public revoke execute on functions from anon, public;
grant execute on function public.is_coach(), public.in_program(uuid), public.can_see_block(uuid) to authenticated;
revoke execute on function public.handle_new_user() from authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin;

-- Vidéos : seulement des fichiers vidéo, 50 Mo max
update storage.buckets set allowed_mime_types = array['video/*'], file_size_limit = 52428800 where id = 'videos';
