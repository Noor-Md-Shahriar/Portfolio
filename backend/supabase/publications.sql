-- Structured publications + CV-from-DB. Run in Supabase SQL editor. Safe to re-run.
-- Source of truth = your approved wording from Noor_Resume_Academic.docx / your UGV page.
-- NOTHING here is verified by Supabase; verify titles/venues/years/DOIs yourself.

drop table if exists public.publications;

create table public.publications (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in ('journal','conference','preprint','thesis','book','chapter','other')),
  year          int  not null,
  title         text not null,
  doi           text unique,
  authors       text not null,
  venue_name    text,
  venue_detail  text,
  venue_full    text,
  publisher     text,
  url           text,
  accent        text not null default 'violet',
  status        text not null default 'published',
  sort          int  not null default 100,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.publications enable row level security;

-- Public read access for published entries
create policy "publications public read published"
  on public.publications for select
  using (status = 'published');

-- Admin full access (when authenticated)
create policy "publications admin all"
  on public.publications for all
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- Seed your two EXISTING verified publications.
insert into public.publications (type, year, title, authors, doi, venue_name, venue_detail, venue_full, publisher, accent, sort)
values
('journal', 2023,
 'Triple broadband polarization-insensitive tunable terahertz metamaterial absorber on the hybrid graphene–gold pattern',
 'A. B. M. Hossain, A. Khaleque, M. Hosen, N. M. Shahriar, M. Mizan',
 '10.1364/OPTCON.487658', 'Optics Continuum', 'vol. 2', 'Optics Continuum', 'Optica Publishing Group', 'violet', 10),
('conference', 2023,
 'Polarization-insensitive terahertz tunable broadband metamaterial absorber on U-shaped graphene array',
 'B. M. A. Hossain, A. Khaleque, N. M. Shahriar, M. S. Hosen, K. S. R. Shaha, M. Mizan',
 '10.1109/ECCE57851.2023.10101545', 'IEEE ECCE 2023', 'pp. 1–5', '2023 International Conference on Electrical, Computer and Communication Engineering (ECCE), Chittagong, Bangladesh', 'IEEE', 'indigo', 20);
