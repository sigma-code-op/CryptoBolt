-- ============================================================================
-- CryptoBolt: Trading Course Pro (paid, account-gated online course)
-- ============================================================================
-- Run this ONCE in Supabase -> SQL Editor, then run supabase/course-pro-seed.sql to load the
-- lessons. SAFE TO RE-RUN (IF NOT EXISTS / DROP POLICY IF EXISTS everywhere).
--
-- How the paywall works (this is real protection, not just hiding a page):
--   * course_lessons         = the public outline (titles, goals, minutes, which lessons are free previews)
--   * course_lesson_content  = the actual lesson text + quiz. Row Level Security only returns a row when the
--                              lesson is a free preview OR the signed-in user has a row in course_access.
--                              A visitor without access cannot read paid lessons even with the public anon key.
--   * course_access          = who has paid. Users can only READ their own row. Nobody can insert from the
--                              browser. You grant access from the SQL editor after a payment arrives:
--                                  select public.grant_course_access('buyer@email.com', 'pro', 'paid via IBAN 2026-11-28');
--                              and remove it with:
--                                  select public.revoke_course_access('buyer@email.com');
--   * course_progress/notes  = each user's own progress, quiz scores and plan notes (RLS: own rows only)
-- Never put the service_role key in frontend code.
-- ============================================================================

create table if not exists public.course_lessons (
    id          text primary key,
    course      text not null default 'pro',
    position    int  not null,
    group_name  text not null,
    title       text not null,
    goal        text not null default '',
    minutes     int  not null default 10,
    is_preview  boolean not null default false
);

create table if not exists public.course_lesson_content (
    id        text primary key references public.course_lessons(id) on delete cascade,
    body_html text not null,
    quiz      jsonb not null default '[]'::jsonb
);

create table if not exists public.course_access (
    user_id    uuid not null references auth.users(id) on delete cascade,
    course     text not null default 'pro',
    granted_at timestamptz not null default now(),
    note       text,
    primary key (user_id, course)
);

create table if not exists public.course_progress (
    user_id    uuid not null references auth.users(id) on delete cascade,
    lesson_id  text not null references public.course_lessons(id) on delete cascade,
    completed  boolean not null default false,
    quiz_score int,
    quiz_total int,
    updated_at timestamptz not null default now(),
    primary key (user_id, lesson_id)
);

create table if not exists public.course_notes (
    user_id    uuid not null references auth.users(id) on delete cascade,
    course     text not null default 'pro',
    note_key   text not null,
    content    text not null default '',
    updated_at timestamptz not null default now(),
    primary key (user_id, course, note_key)
);

alter table public.course_lessons        enable row level security;
alter table public.course_lesson_content enable row level security;
alter table public.course_access         enable row level security;
alter table public.course_progress       enable row level security;
alter table public.course_notes          enable row level security;

-- Does the signed-in user own this course? (SECURITY DEFINER so policies can call it safely.)
create or replace function public.has_course_access(p_course text default 'pro')
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1 from public.course_access a
        where a.user_id = auth.uid() and a.course = p_course
    );
$$;
grant execute on function public.has_course_access(text) to anon, authenticated;

-- ---------------------------------------------------------------- policies
drop policy if exists "Anyone can read the course outline" on public.course_lessons;
create policy "Anyone can read the course outline"
    on public.course_lessons for select
    using (true);

drop policy if exists "Preview lessons are public, paid lessons need access" on public.course_lesson_content;
create policy "Preview lessons are public, paid lessons need access"
    on public.course_lesson_content for select
    using (
        exists (
            select 1 from public.course_lessons l
            where l.id = course_lesson_content.id
              and (l.is_preview or public.has_course_access(l.course))
        )
    );

drop policy if exists "Users can see their own course access" on public.course_access;
create policy "Users can see their own course access"
    on public.course_access for select
    using (user_id = auth.uid());
-- (no insert/update/delete policies on purpose: only you, via the SQL editor, can grant access)

drop policy if exists "Users can read their own course progress" on public.course_progress;
create policy "Users can read their own course progress"
    on public.course_progress for select using (user_id = auth.uid());
drop policy if exists "Users can insert their own course progress" on public.course_progress;
create policy "Users can insert their own course progress"
    on public.course_progress for insert with check (user_id = auth.uid());
drop policy if exists "Users can update their own course progress" on public.course_progress;
create policy "Users can update their own course progress"
    on public.course_progress for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can read their own course notes" on public.course_notes;
create policy "Users can read their own course notes"
    on public.course_notes for select using (user_id = auth.uid());
drop policy if exists "Course owners can insert their own notes" on public.course_notes;
create policy "Course owners can insert their own notes"
    on public.course_notes for insert
    with check (user_id = auth.uid() and public.has_course_access(course));
drop policy if exists "Course owners can update their own notes" on public.course_notes;
create policy "Course owners can update their own notes"
    on public.course_notes for update
    using (user_id = auth.uid() and public.has_course_access(course))
    with check (user_id = auth.uid() and public.has_course_access(course));

-- ---------------------------------------------------------------- admin helpers (SQL editor only)
create or replace function public.grant_course_access(p_email text, p_course text default 'pro', p_note text default null)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
    v_id uuid;
begin
    select id into v_id from auth.users where lower(email) = lower(trim(p_email)) limit 1;
    if v_id is null then
        return 'No account found for ' || p_email || '. Ask the buyer to create a free account at cryptobolt.io/account first, then run this again.';
    end if;
    insert into public.course_access (user_id, course, note)
    values (v_id, p_course, p_note)
    on conflict (user_id, course) do update
        set note = coalesce(excluded.note, public.course_access.note);
    return 'Access to "' || p_course || '" granted to ' || p_email;
end;
$$;

create or replace function public.revoke_course_access(p_email text, p_course text default 'pro')
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
    v_id uuid;
begin
    select id into v_id from auth.users where lower(email) = lower(trim(p_email)) limit 1;
    if v_id is null then
        return 'No account found for ' || p_email;
    end if;
    delete from public.course_access where user_id = v_id and course = p_course;
    return 'Access to "' || p_course || '" removed for ' || p_email;
end;
$$;

-- Browser users (anon / authenticated) must NEVER be able to call these two.
revoke all on function public.grant_course_access(text, text, text) from public, anon, authenticated;
revoke all on function public.revoke_course_access(text, text)       from public, anon, authenticated;

-- ---------------------------------------------------------------- handy queries for you
-- Who has access:      select u.email, a.granted_at, a.note from public.course_access a join auth.users u on u.id = a.user_id order by a.granted_at desc;
-- Grant after payment: select public.grant_course_access('buyer@email.com', 'pro', 'paid via IBAN');
-- Remove access:       select public.revoke_course_access('buyer@email.com');