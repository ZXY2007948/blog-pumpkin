-- 博客文章 / 随笔 Supabase 初始化 SQL
-- 在 Supabase Dashboard → SQL Editor 中执行一次。
-- 与 guestbook_messages 同一套项目；本表只对匿名访客开放读取，不开放写入。

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('article', 'essay')),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text not null default '',
  tags text[] not null default '{}',
  post_date timestamptz not null,
  cover text,
  body text not null check (char_length(btrim(body)) > 0),
  draft boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posts enable row level security;

-- 匿名访客只能读取已发布（draft = false）的文章。
grant select on public.posts to anon;

-- 服务端写库角色（service_role）：本站后台 API 用 secret 密钥写库，需要全部表权限。
-- service_role 绕过 RLS，但表级 grant 必须显式授予，否则写操作报 permission denied。
grant usage on schema public to service_role;
grant all on public.posts to service_role;

create policy "Anyone can read published posts"
  on public.posts
  for select
  to anon
  using (draft = false);

-- 注意：不向 anon 授予 insert / update / delete。
-- 文章发布与编辑由本站 /admin 后台完成，服务端接口用 service_role 密钥写库；
-- 匿名浏览器只持有只读的 anon key，不具备写权限。

create index if not exists posts_kind_date_idx
  on public.posts (kind, post_date desc);

create index if not exists posts_slug_idx
  on public.posts (slug);

-- updated_at 自动刷新触发器（可选，便于看最后修改时间）。
create or replace function public.set_posts_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_posts_updated_at();
