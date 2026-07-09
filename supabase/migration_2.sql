-- =============================================================
-- Migration 2 — гишүүд, хуулийн төслийн эх үүсвэр, иргэний бүртгэл
-- Supabase SQL Editor дээр НЭМЭЛТЭЭР ажиллуулна (schema.sql-ийн дараа)
-- =============================================================

-- ---------- members (УИХ-ын гишүүд, зөвхөн эдгээрт member_id хэрэгтэй) ----------
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  photo_url text,
  created_at timestamptz not null default now()
);

alter table members enable row level security;

drop policy if exists "members_public_read" on members;
create policy "members_public_read" on members for select using (true);

drop policy if exists "members_admin_insert" on members;
create policy "members_admin_insert" on members
  for insert with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

drop policy if exists "members_admin_delete" on members;
create policy "members_admin_delete" on members
  for delete using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ---------- bills: хэн (Ерөнхийлөгч / Засгийн газар / аль УИХ гишүүн) оруулснаа тэмдэглэх ----------
alter table bills add column if not exists submitter_type text
  check (submitter_type in ('president', 'government', 'mp'));
alter table bills add column if not exists member_id uuid references members(id);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'bills_member_required_for_mp'
  ) then
    alter table bills add constraint bills_member_required_for_mp check (
      submitter_type is distinct from 'mp' or member_id is not null
    );
  end if;
end $$;

-- ---------- citizen_details (иргэний биеийн байцаалтын мэдээлэл) ----------
-- Санамж: нэвтрэхдээ зөвхөн регистрийн дугаар + нууц үг ашигладаг тул
-- Supabase Auth-ийн и-мэйл талбарт "{регистр}@citizen.local" гэсэн синтетик
-- и-мэйл ашиглана (энэ и-мэйл хэрэглэгчид харагдахгүй, зөвхөн дотооддоо).
create table if not exists citizen_details (
  id uuid primary key references profiles(id) on delete cascade,
  full_name text not null,
  phone text not null,
  register_number text not null unique,
  address text,
  gender text check (gender in ('male', 'female')),
  created_at timestamptz not null default now()
);

alter table citizen_details enable row level security;

drop policy if exists "citizen_details_select_own_or_admin" on citizen_details;
create policy "citizen_details_select_own_or_admin" on citizen_details
  for select using (
    auth.uid() = id
    or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

drop policy if exists "citizen_details_insert_own" on citizen_details;
create policy "citizen_details_insert_own" on citizen_details
  for insert with check (auth.uid() = id);

-- ---------- Storage: гишүүдийн зураг ----------
insert into storage.buckets (id, name, public)
values ('member-photos', 'member-photos', true)
on conflict (id) do nothing;

drop policy if exists "member_photos_public_read" on storage.objects;
create policy "member_photos_public_read" on storage.objects
  for select using (bucket_id = 'member-photos');

drop policy if exists "member_photos_admin_insert" on storage.objects;
create policy "member_photos_admin_insert" on storage.objects
  for insert with check (
    bucket_id = 'member-photos'
    and exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ---------- votes: одооноос зөвхөн нэвтэрсэн хэрэглэгч, нэг удаа санал өгнө ----------
-- Хуучин localStorage-аар хязгаарлаж байсныг Postgres constraint-аар сольж байна.
update votes set user_id = null where false; -- (no-op, зөвхөн doc зорилгоор)

do $$
begin
  if exists (select 1 from votes where user_id is null) then
    raise notice 'Анхаар: user_id хоосон votes мөрүүд байна, эдгээрийг устгах эсвэл бодит хэрэглэгчид холбоно уу.';
  end if;
end $$;

alter table votes alter column user_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'votes_one_per_user_per_section'
  ) then
    alter table votes add constraint votes_one_per_user_per_section unique (section_id, user_id);
  end if;
end $$;

drop policy if exists "votes_public_insert" on votes;
create policy "votes_authenticated_insert" on votes
  for insert with check (auth.uid() = user_id);

-- ---------- comments: мөн адил нэвтэрсэн байхыг шаардана ----------
alter table comments alter column user_id set not null;

drop policy if exists "comments_public_insert" on comments;
create policy "comments_authenticated_insert" on comments
  for insert with check (
    auth.uid() = user_id and length(text) > 0 and length(text) < 3000
  );

-- =============================================================
-- Хэрэв дээрх ALTER COLUMN ... SET NOT NULL алдаа өгвөл (жишээ нь туршилтын
-- үеийн хуучин, user_id хоосон vote/comment мөр байгаа бол), эхлээд тэдгээрийг
-- устгана уу:
--
--   delete from votes where user_id is null;
--   delete from comments where user_id is null;
--
-- дараа нь дээрх migration-ыг дахин ажиллуулна.
-- =============================================================
