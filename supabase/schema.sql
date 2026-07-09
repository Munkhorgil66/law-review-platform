-- =============================================================
-- Хуулийн төсөл үнэлэх систем — Supabase schema
-- Supabase Dashboard -> SQL Editor дээр бүхэлд нь ажиллуулна
-- =============================================================

-- ---------- profiles (admin эсэхийг тэмдэглэх) ----------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'citizen' check (role in ('citizen', 'admin')),
  created_at timestamptz not null default now()
);

-- Шинэ хэрэглэгч бүртгүүлэх бүрд profiles мөр автоматаар үүсгэх
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'citizen');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------- bills (хуулийн төслүүд) ----------
create table if not exists bills (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('draft', 'submitted')),
  -- draft      = Боловсруулж буй хуулийн төслүүд
  -- submitted  = Өргөн мэдүүлсэн хуулийн төслүүд
  source_filename text,
  uploaded_by uuid references profiles (id),
  created_at timestamptz not null default now()
);

-- ---------- sections (Зүйл / Хэсэг / Заалт шаталсан бүтэц) ----------
create table if not exists sections (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references bills (id) on delete cascade,
  parent_id uuid references sections (id) on delete cascade,
  title text not null,        -- жишээ нь "3.1.1." эсвэл "2 дугаар зүйл."
  content text not null default '',
  level int not null default 0,   -- 0 = Зүйл, 1 = Хэсэг, 2 = Заалт
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists sections_bill_id_idx on sections (bill_id);
create index if not exists sections_parent_id_idx on sections (parent_id);

-- ---------- votes (like / dislike) ----------
-- Одоогоор e-Mongolia нэвтрэлт холбогдоогүй тул user_id nullable,
-- давхар санал өгөхөөс сэргийлэхийг клиент талд (localStorage) хийнэ.
-- e-Mongolia холбогдсоны дараа user_id-г заавал болгож,
-- unique(section_id, user_id) constraint нэмнэ.
create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections (id) on delete cascade,
  user_id uuid references profiles (id),
  type text not null check (type in ('like', 'dislike')),
  created_at timestamptz not null default now()
);

create index if not exists votes_section_id_idx on votes (section_id);

-- ---------- comments ----------
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections (id) on delete cascade,
  user_id uuid references profiles (id),
  author_name text not null default 'Нэргүй хэрэглэгч',
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists comments_section_id_idx on comments (section_id);

-- =============================================================
-- Row Level Security
-- =============================================================
alter table profiles enable row level security;
alter table bills enable row level security;
alter table sections enable row level security;
alter table votes enable row level security;
alter table comments enable row level security;

-- profiles: хүн бүр өөрийн мөрийг харна, admin бүгдийг харна
create policy "profiles_select_own_or_admin" on profiles
  for select using (
    auth.uid() = id
    or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- bills: хүн бүр (нэвтрээгүй ч гэсэн) уншиж болно
create policy "bills_public_read" on bills
  for select using (true);

-- bills: зөвхөн admin нэмнэ / устгана
create policy "bills_admin_write" on bills
  for insert with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "bills_admin_delete" on bills
  for delete using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- sections: нээлттэй унших, зөвхөн admin бичих
create policy "sections_public_read" on sections
  for select using (true);

create policy "sections_admin_write" on sections
  for insert with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- votes: нээлттэй унших, хэн ч (нэвтрээгүй ч) нэмж болно (e-Mongolia хүртэл түр)
create policy "votes_public_read" on votes
  for select using (true);

create policy "votes_public_insert" on votes
  for insert with check (true);

-- comments: нээлттэй унших, хэн ч нэмж болно
create policy "comments_public_read" on comments
  for select using (true);

create policy "comments_public_insert" on comments
  for insert with check (
    length(text) > 0 and length(text) < 3000
  );

-- =============================================================
-- Анхны admin хэрэглэгчийг гараар тохируулах жишээ (и-мэйлээ солино уу):
--
--   update profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'admin@example.mn');
-- =============================================================
