-- 博客留言板 Supabase 初始化 SQL
-- 在 Supabase Dashboard → SQL Editor 中执行一次。

create table if not exists public.guestbook_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  email text not null check (char_length(btrim(email)) between 1 and 254),
  content text not null check (char_length(btrim(content)) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.guestbook_messages enable row level security;

-- 匿名访客可以读取公开留言。
grant select on public.guestbook_messages to anon;

-- 匿名访客可以提交留言；不允许匿名修改、删除或点赞。
grant insert on public.guestbook_messages to anon;

create policy "Anyone can read guestbook messages"
  on public.guestbook_messages
  for select
  to anon
  using (true);

create policy "Anyone can submit guestbook messages"
  on public.guestbook_messages
  for insert
  to anon
  with check (
    char_length(btrim(name)) between 1 and 40
    and char_length(btrim(email)) between 1 and 254
    and char_length(btrim(content)) between 1 and 500
  );

-- 可选：按时间倒序查看最新留言。
create index if not exists guestbook_messages_created_at_idx
  on public.guestbook_messages (created_at desc);
