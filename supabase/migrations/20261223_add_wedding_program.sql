-- Той бағдарламасы / хуримын хөтөлбөр
-- Each wedding can store its programme as a list of rows:
--   [{"time": "17:00", "kk": "Қонақтарды қарсы алу", "mn": "Зочдыг угтан авах"}, ...]
-- Run once in Supabase → SQL Editor before deploying the new form.

alter table public.weddings
  add column if not exists program jsonb;

-- Make the REST API see the new column right away.
notify pgrst, 'reload schema';
