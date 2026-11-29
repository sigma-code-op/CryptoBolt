-- ============================================================================
-- Trading Course Pro: Trade Journal + Edge Report (student's own trades)
-- ============================================================================
-- Run ONCE in Supabase -> SQL Editor, AFTER supabase/course-pro.sql (it uses has_course_access()).
-- Safe to re-run. Each student can only see and change their OWN trades, and only while they have
-- course access (Row Level Security). Nothing here can be read by other students or the public.
-- ============================================================================

create table if not exists public.course_trades (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid not null references auth.users(id) on delete cascade,
    course     text not null default 'pro',
    traded_on  date not null default current_date,
    market     text not null default '' check (char_length(market) <= 24),
    direction  text not null default 'long' check (direction in ('long', 'short')),
    setup      text not null default '' check (char_length(setup) <= 40),
    result_r   numeric(8, 3) not null check (result_r between -50 and 50),
    rules_ok   boolean not null default true,
    mood       text not null default '' check (char_length(mood) <= 24),
    note       text not null default '' check (char_length(note) <= 400),
    created_at timestamptz not null default now()
);

create index if not exists course_trades_user_day_idx on public.course_trades (user_id, traded_on desc, created_at desc);

alter table public.course_trades enable row level security;

drop policy if exists "Course owners can read their own trades" on public.course_trades;
create policy "Course owners can read their own trades"
    on public.course_trades for select
    using (user_id = auth.uid() and public.has_course_access(course));

drop policy if exists "Course owners can add their own trades" on public.course_trades;
create policy "Course owners can add their own trades"
    on public.course_trades for insert
    with check (
        user_id = auth.uid() and public.has_course_access(course)
        and (select count(*) from public.course_trades t where t.user_id = auth.uid()) < 2000
    );

drop policy if exists "Course owners can edit their own trades" on public.course_trades;
create policy "Course owners can edit their own trades"
    on public.course_trades for update
    using (user_id = auth.uid() and public.has_course_access(course))
    with check (user_id = auth.uid() and public.has_course_access(course));

drop policy if exists "Course owners can delete their own trades" on public.course_trades;
create policy "Course owners can delete their own trades"
    on public.course_trades for delete
    using (user_id = auth.uid() and public.has_course_access(course));

-- Quick check after running:  select count(*) from public.course_trades;   -- 0 rows at first