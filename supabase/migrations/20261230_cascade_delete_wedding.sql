-- Бүртгэл устгахад түүний ирц (rsvp) болон тілектері (wedding_messages) хамт устна.
-- Урилга устгах үед гардаг "rsvp_wedding_id_fkey" алдааг засна.
-- Run once in Supabase → SQL Editor. It deletes nothing by itself.

do $$
declare
  fk record;
begin
  for fk in
    select c.conname, c.conrelid::regclass as child, a.attname as col, ra.attname as ref_col
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    join pg_attribute ra on ra.attrelid = c.confrelid and ra.attnum = c.confkey[1]
    where c.contype = 'f'
      and c.confrelid = 'public.weddings'::regclass
      and c.conrelid in (to_regclass('public.rsvp'), to_regclass('public.wedding_messages'))
      and array_length(c.conkey, 1) = 1
      and c.confdeltype <> 'c'
  loop
    execute format('alter table %s drop constraint %I', fk.child, fk.conname);
    execute format(
      'alter table %s add constraint %I foreign key (%I) references public.weddings (%I) on delete cascade',
      fk.child, fk.conname, fk.col, fk.ref_col
    );
  end loop;
end $$;

-- Шалгах: доорх хүснэгтэд rsvp, wedding_messages хоёр хоёулаа "CASCADE" гэж гарна.
select conrelid::regclass as "table", pg_get_constraintdef(oid) as rule
from pg_constraint
where contype = 'f' and confrelid = 'public.weddings'::regclass;
