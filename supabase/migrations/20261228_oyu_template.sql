-- Шинэ загварууд / жаңа дизайндар: Voyage ('voyage') and Oyu ('oyu'), үйлену той
-- Same script as 20261228_voyage_template.sql: running either one, or both in
-- any order, leaves all 12 keys allowed.
-- The designs now use 12 keys:
--   үйлену той: romantic, luxury, bohemian, sage, blush, midnight, terracotta, voyage, oyu
--   қыз ұзату : azure, saukele, aqqu
-- If weddings.template is a plain text column, nothing needs to change and
-- this script does nothing. If it is an enum, or has a check constraint
-- listing the allowed designs, 'voyage' and 'oyu' are added to it.
-- Safe to run more than once. Run in Supabase → SQL Editor before deploying.

do $$
declare
  col_type regtype;
  is_enum boolean;
  con record;
  dropped int := 0;
begin
  select a.atttypid::regtype, t.typtype = 'e'
    into col_type, is_enum
  from pg_attribute a
  join pg_type t on t.oid = a.atttypid
  where a.attrelid = 'public.weddings'::regclass
    and a.attname = 'template'
    and not a.attisdropped;

  if col_type is null then
    raise notice 'public.weddings.template not found, nothing to do';
    return;
  end if;

  if is_enum then
    execute format('alter type %s add value if not exists %L', col_type, 'voyage');
    execute format('alter type %s add value if not exists %L', col_type, 'oyu');
    raise notice 'enum % now includes voyage and oyu', col_type;
    return;
  end if;

  -- Text column with a check constraint on the design name: replace it.
  for con in
    select conname
    from pg_constraint
    where conrelid = 'public.weddings'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%template%'
  loop
    execute format('alter table public.weddings drop constraint %I', con.conname);
    dropped := dropped + 1;
  end loop;

  if dropped > 0 then
    alter table public.weddings
      add constraint weddings_template_check check (
        template is null or template in (
          'romantic', 'luxury', 'bohemian', 'sage', 'blush', 'midnight', 'terracotta', 'voyage', 'oyu',
          'azure', 'saukele', 'aqqu'
        )
      ) not valid;
    raise notice 'template check constraint replaced';
  end if;
end $$;

-- Make the REST API see the change right away.
notify pgrst, 'reload schema';
