-- Dwarkadhum: tables, access rules and search.
-- Signed-out visitors can only call preview_search() and browse_labels().

create table public.labels (
  kind text not null check (kind in ('god','festival','problem','time')),
  slug text not null,
  name text not null,
  name_dev text not null,
  grp text,
  note text,
  sort int not null default 0,
  primary key (kind, slug)
);

create table public.texts (
  id bigint generated always as identity primary key,
  slug text not null unique,
  type text not null check (type in ('shloka','stotra','ritual','pooja')),
  title text not null,
  title_dev text not null,
  language text not null check (language in ('sa','hi','mr')),
  length text not null check (length in ('short','long')),
  minutes int not null check (minutes > 0),
  intro text not null,
  origin text not null,
  rights text not null,
  who text,
  caution text,
  variants text,
  things text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  reviewer text,
  search_text text not null,
  check ((minutes <= 5) = (length = 'short')),
  check (status = 'draft' or coalesce(reviewer, '') <> '')
);

create table public.text_labels (
  text_id bigint not null references public.texts on delete cascade,
  kind text not null,
  slug text not null,
  primary key (text_id, kind, slug),
  foreign key (kind, slug) references public.labels
);
create index on public.text_labels (kind, slug);

create table public.verses (
  text_id bigint not null references public.texts on delete cascade,
  pos int not null,
  dev text not null,
  latin text not null,
  primary key (text_id, pos)
);

create table public.steps (
  text_id bigint not null references public.texts on delete cascade,
  pos int not null,
  title text not null,
  body text not null,
  dev text,
  latin text,
  primary key (text_id, pos)
);

create table public.sources (
  text_id bigint not null references public.texts on delete cascade,
  pos int not null,
  title text not null,
  url text not null,
  compared text not null,
  primary key (text_id, pos)
);

-- Access: nothing for signed-out visitors, published texts only for signed-in users.
alter table public.labels enable row level security;
alter table public.texts enable row level security;
alter table public.text_labels enable row level security;
alter table public.verses enable row level security;
alter table public.steps enable row level security;
alter table public.sources enable row level security;

revoke all on public.labels, public.texts, public.text_labels, public.verses, public.steps, public.sources
  from anon, authenticated;
grant select on public.labels, public.texts, public.text_labels, public.verses, public.steps, public.sources
  to authenticated;

create policy "signed in" on public.labels for select to authenticated using (true);
create policy "published" on public.texts for select to authenticated using (status = 'published');
create policy "published" on public.text_labels for select to authenticated
  using (exists (select 1 from public.texts t where t.id = text_id));
create policy "published" on public.verses for select to authenticated
  using (exists (select 1 from public.texts t where t.id = text_id));
create policy "published" on public.steps for select to authenticated
  using (exists (select 1 from public.texts t where t.id = text_id));
create policy "published" on public.sources for select to authenticated
  using (exists (select 1 from public.texts t where t.id = text_id));

-- Every search word must begin some word of search_text. Both sides are put
-- through the same spelling rules first (lib/search.ts).
create function public.find_texts(words text[] default '{}', filters jsonb default '{}')
returns table (slug text, type text, title text, title_dev text, length text, minutes int, gods text[])
language sql stable set search_path = '' as $$
  select t.slug, t.type, t.title, t.title_dev, t.length, t.minutes,
    array(select l.name from public.text_labels tl join public.labels l using (kind, slug)
          where tl.text_id = t.id and tl.kind = 'god' order by l.sort)
  from public.texts t
  where t.status = 'published'
    and (filters->>'type' is null or t.type = filters->>'type')
    and (filters->>'length' is null or t.length = filters->>'length')
    and not exists (
      select 1 from unnest(array['god','festival','problem','time']) k
      where filters->>k is not null and not exists (
        select 1 from public.text_labels tl
        where tl.text_id = t.id and tl.kind = k and tl.slug = filters->>k))
    and not exists (
      select 1 from unnest(words[1:8]) w
      where not exists (
        select 1 from unnest(string_to_array(t.search_text, ' ')) s where starts_with(s, w)))
  order by t.title
$$;

-- Signed-out search: at most 5 titles and the total.
create function public.preview_search(words text[] default '{}', filters jsonb default '{}')
returns jsonb language sql stable security definer set search_path = '' as $$
  with found as (select * from public.find_texts(words, filters))
  select jsonb_build_object(
    'total', (select count(*) from found),
    'titles', coalesce((select jsonb_agg(jsonb_build_object(
        'slug', f.slug, 'type', f.type, 'title', f.title, 'title_dev', f.title_dev))
      from (select * from found limit 5) f), '[]'::jsonb))
$$;

-- Labels that have at least one published text, so no one opens an empty page.
create function public.browse_labels()
returns table (kind text, slug text, name text, name_dev text, grp text, note text)
language sql stable security definer set search_path = '' as $$
  select l.kind, l.slug, l.name, l.name_dev, l.grp, l.note
  from public.labels l
  where exists (select 1 from public.text_labels tl join public.texts t on t.id = tl.text_id
                where tl.kind = l.kind and tl.slug = l.slug and t.status = 'published')
  order by l.kind, l.sort
$$;

create function public.delete_my_account()
returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid())
$$;

-- Used only by "npm run import" with the secret key. One text, all or nothing.
create function public.import_text(t jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare tid bigint;
begin
  if t->>'status' = 'published' and jsonb_array_length(t->'sources') < 2 then
    raise exception 'A published text needs two sources: %', t->>'slug';
  end if;
  delete from public.texts x where x.slug = t->>'slug';
  insert into public.texts (slug, type, title, title_dev, language, length, minutes, intro, origin, rights,
    who, caution, variants, things, status, reviewer, search_text)
  values (t->>'slug', t->>'type', t->>'title', t->>'title_dev', t->>'language', t->>'length',
    (t->>'minutes')::int, t->>'intro', t->>'origin', t->>'rights', t->>'who', t->>'caution', t->>'variants',
    array(select jsonb_array_elements_text(t->'things')), t->>'status', t->>'reviewer', t->>'search_text')
  returning id into tid;
  insert into public.text_labels select tid, x->>'kind', x->>'slug' from jsonb_array_elements(t->'labels') x;
  insert into public.verses select tid, n, x->>'dev', x->>'latin'
    from jsonb_array_elements(t->'verses') with ordinality a(x, n);
  insert into public.steps select tid, n, x->>'title', x->>'body', x->>'dev', x->>'latin'
    from jsonb_array_elements(t->'steps') with ordinality a(x, n);
  insert into public.sources select tid, n, x->>'title', x->>'url', x->>'compared'
    from jsonb_array_elements(t->'sources') with ordinality a(x, n);
end $$;

create function public.import_labels(list jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.labels (kind, slug, name, name_dev, grp, note, sort)
  select x->>'kind', x->>'slug', x->>'name', x->>'name_dev', x->>'grp', x->>'note', n
  from jsonb_array_elements(list) with ordinality a(x, n)
  on conflict (kind, slug) do update set name = excluded.name, name_dev = excluded.name_dev,
    grp = excluded.grp, note = excluded.note, sort = excluded.sort
$$;

revoke execute on function public.find_texts, public.preview_search, public.browse_labels,
  public.delete_my_account, public.import_text, public.import_labels from public, anon, authenticated;
grant execute on function public.preview_search, public.browse_labels to anon, authenticated;
grant execute on function public.find_texts, public.delete_my_account to authenticated;
grant execute on function public.import_text, public.import_labels to service_role;
