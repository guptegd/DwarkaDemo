-- A plain-English meaning for each verse, and a note on how and when a text is recited.
alter table public.verses add column meaning text;
alter table public.texts add column recite text;

create or replace function public.import_text(t jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare tid bigint;
begin
  if t->>'status' = 'published' and jsonb_array_length(t->'sources') < 2 then
    raise exception 'A published text needs two sources: %', t->>'slug';
  end if;
  delete from public.texts x where x.slug = t->>'slug';
  insert into public.texts (slug, type, title, title_dev, language, length, minutes, intro, origin, rights,
    who, caution, variants, recite, things, status, reviewer, search_text)
  values (t->>'slug', t->>'type', t->>'title', t->>'title_dev', t->>'language', t->>'length',
    (t->>'minutes')::int, t->>'intro', t->>'origin', t->>'rights', t->>'who', t->>'caution', t->>'variants',
    t->>'recite', array(select jsonb_array_elements_text(t->'things')), t->>'status', t->>'reviewer', t->>'search_text')
  returning id into tid;
  insert into public.text_labels select tid, x->>'kind', x->>'slug' from jsonb_array_elements(t->'labels') x;
  insert into public.verses select tid, n, x->>'dev', x->>'latin', x->>'meaning'
    from jsonb_array_elements(t->'verses') with ordinality a(x, n);
  insert into public.steps select tid, n, x->>'title', x->>'body', x->>'dev', x->>'latin'
    from jsonb_array_elements(t->'steps') with ordinality a(x, n);
  insert into public.sources select tid, n, x->>'title', x->>'url', x->>'compared'
    from jsonb_array_elements(t->'sources') with ordinality a(x, n);
end $$;

revoke execute on function public.import_text from public, anon, authenticated;
