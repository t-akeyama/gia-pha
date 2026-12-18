-- =====================================================================
--  GIA PHẢ – CƠ SỞ DỮ LIỆU SUPABASE
--  Chạy toàn bộ file này một lần trong Supabase: SQL Editor → New query → Run.
--  Chạy lại nhiều lần vẫn an toàn (không xóa dữ liệu đã có).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Kiểu dữ liệu ----------
do $$ begin
  create type public.vai_tro as enum ('admin', 'editor', 'viewer');
exception when duplicate_object then null; end $$;

-- ---------- Hồ sơ người dùng (tài khoản) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);

-- ---------- Cây gia phả ----------
create table if not exists public.trees (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  description text,
  -- ai không đăng nhập được xem: 'off' = không ai; 'masked' = người còn sống chỉ hiện tên; 'full' = hiện hết (trừ hồ sơ ẩn)
  public_mode text not null default 'off' check (public_mode in ('off', 'masked', 'full')),
  -- người xem (viewer) có thấy chi tiết người còn sống không
  viewers_see_living boolean not null default true,
  -- bắt buộc xác thực 2 lớp với người sửa dữ liệu
  require_mfa boolean not null default false,
  issues_intro text,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tree_members (
  tree_id uuid not null references public.trees on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role public.vai_tro not null default 'viewer',
  added_by uuid references auth.users on delete set null,
  added_at timestamptz not null default now(),
  primary key (tree_id, user_id)
);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  email text,                      -- nếu có: chỉ tài khoản đúng email này mới nhận được lời mời
  role public.vai_tro not null default 'viewer',
  token uuid not null unique default gen_random_uuid(),
  note text,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  accepted_by uuid references auth.users on delete set null,
  accepted_at timestamptz,
  revoked boolean not null default false
);

create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  mode text not null default 'masked' check (mode in ('masked', 'full')),
  label text,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked boolean not null default false
);

-- ---------- Thành viên dòng họ ----------
create table if not exists public.persons (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  full_name text not null check (length(trim(full_name)) > 0),
  other_names text,                -- tên khác, tên húy, hiệu
  gender text check (gender in ('nam', 'nu')),
  is_deceased boolean not null default false,
  birth_date text,                 -- ghi tự do: "1941", "12/3/1941"
  death_date text,
  death_anniv text,                -- ngày giỗ âm lịch "d/m" (có thể kèm ghi chú)
  hometown text,
  occupation text,
  burial text,
  biography text,
  notes text,
  avatar_path text,                -- đường dẫn ảnh trong kho lưu trữ, hoặc đường dẫn web
  parent_id uuid references public.persons on delete restrict,   -- cha hoặc mẹ là người trong họ
  union_id uuid,                   -- con của cuộc hôn nhân nào (vợ cả, vợ kế…) – tùy chọn
  is_adopted boolean not null default false,  -- con nuôi / thừa tự
  birth_order int,                 -- thứ tự trong anh chị em
  unplaced_under uuid references public.persons on delete set null, -- chưa rõ cha mẹ: tạm xếp dưới nhánh của người này
  branch_no int,                   -- số chi (người đứng đầu chi)
  branch_label text,               -- tên chi, ví dụ "Chi I – Cụ Phạm Công Nha"
  is_hidden boolean not null default false,   -- ẩn hồ sơ: chỉ người sửa được thấy chi tiết
  dispute_note text,               -- đang có tranh chấp / cần xác minh
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users on delete set null,
  updated_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);
create index if not exists persons_tree_idx on public.persons (tree_id);
create index if not exists persons_parent_idx on public.persons (parent_id);

-- Hôn nhân: một người có thể có nhiều vợ/chồng (tái hôn, vợ cả, vợ kế…)
create table if not exists public.unions (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  person_id uuid not null references public.persons on delete cascade,
  spouse_id uuid references public.persons on delete set null,  -- nếu vợ/chồng cũng có hồ sơ trong cây
  spouse_name text,
  label text,                      -- "Bà cả", "Bà kế", "Chồng sau"…
  spouse_details text,             -- năm sinh, quê, mộ… (ghi tự do)
  spouse_death_anniv text,         -- ngày giỗ âm lịch của vợ/chồng "d/m"
  status text not null default 'married' check (status in ('married', 'widowed', 'divorced', 'unknown')),
  order_no int not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists unions_person_idx on public.unions (person_id);
do $$ begin
  alter table public.persons add constraint persons_union_fk foreign key (union_id) references public.unions on delete set null;
exception when duplicate_object then null; end $$;

-- Mục "cần kiểm tra" (thông tin thiếu, mâu thuẫn)
create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  no int not null,
  content text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  resolution text,
  created_at timestamptz not null default now(),
  unique (tree_id, no)
);
create table if not exists public.person_issues (
  person_id uuid not null references public.persons on delete cascade,
  issue_id uuid not null references public.issues on delete cascade,
  primary key (person_id, issue_id)
);

-- Sự kiện: giỗ, sinh nhật, họp mặt…
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  kind text not null default 'khac' check (kind in ('gio', 'sinh_nhat', 'hop_mat', 'thanh_minh', 'khac')),
  title text not null,
  is_lunar boolean not null default true,
  day int check (day between 1 and 31),
  month int check (month between 1 and 12),
  year int,                        -- để trống = lặp lại hằng năm
  location text,
  notes text,
  person_id uuid references public.persons on delete cascade,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- Tài liệu: ảnh, giấy tờ, gia phả giấy, thư từ…
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  title text not null,
  kind text not null default 'khac' check (kind in ('anh', 'giay_to', 'gia_pha_giay', 'thu_tu', 'tai_lieu_lich_su', 'khac')),
  description text,
  storage_path text,               -- file trong kho lưu trữ "tai-lieu"
  url text,                        -- hoặc đường dẫn web
  person_id uuid references public.persons on delete set null,
  event_id uuid references public.events on delete set null,
  branch_person_id uuid references public.persons on delete set null,  -- gắn với cả nhánh của người này
  uploaded_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  check (storage_path is not null or url is not null)
);

-- Góp ý / đề xuất sửa / báo sai
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees on delete cascade,
  person_id uuid references public.persons on delete set null,
  kind text not null default 'sua' check (kind in ('sua', 'them', 'bao_sai')),
  content text not null,
  proposed jsonb,                  -- các trường đề xuất thay đổi (nếu có)
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users on delete set null,
  reviewed_at timestamptz,
  review_note text
);

-- Lịch sử chỉnh sửa
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  tree_id uuid,
  table_name text not null,
  row_id uuid,
  action text not null,
  old_data jsonb,
  new_data jsonb,
  actor uuid default auth.uid(),
  at timestamptz not null default now()
);
create index if not exists audit_tree_idx on public.audit_log (tree_id, at desc);

-- ---------- Bổ sung (bản 2): giới thiệu dòng họ, tài liệu công khai, nhắc giỗ qua email ----------
alter table public.trees add column if not exists intro text;                      -- nội dung trang Giới thiệu
alter table public.documents add column if not exists is_public boolean not null default false; -- khách cũng xem được (chỉ tài liệu dạng đường dẫn web)
alter table public.tree_members add column if not exists nhac_email boolean not null default false; -- tự nhận email nhắc giỗ
alter table public.tree_members add column if not exists nhac_truoc int not null default 3;
do $$ begin
  alter table public.tree_members add constraint tree_members_nhac_truoc_check check (nhac_truoc between 0 and 30);
exception when duplicate_object then null; end $$;
create table if not exists public.reminder_log (
  user_id uuid not null references auth.users on delete cascade,
  tree_id uuid not null references public.trees on delete cascade,
  for_date date not null,
  item_keys text[] not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, tree_id, for_date)
);

-- =====================================================================
--  HÀM PHÂN QUYỀN
-- =====================================================================
create or replace function public.my_role(t uuid) returns public.vai_tro
language sql stable security definer set search_path = public as $$
  select role from public.tree_members where tree_id = t and user_id = auth.uid()
$$;

create or replace function public.mfa_ok(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select not require_mfa from public.trees where id = t), true)
      or coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;

create or replace function public.is_member(t uuid) returns boolean
language sql stable as $$ select public.my_role(t) is not null $$;

create or replace function public.can_edit(t uuid) returns boolean
language sql stable as $$ select public.my_role(t) in ('admin', 'editor') and public.mfa_ok(t) $$;

create or replace function public.is_admin(t uuid) returns boolean
language sql stable as $$ select public.my_role(t) = 'admin' and public.mfa_ok(t) $$;

-- =====================================================================
--  BẢO MẬT THEO DÒNG (Row Level Security)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.trees enable row level security;
alter table public.tree_members enable row level security;
alter table public.invites enable row level security;
alter table public.share_links enable row level security;
alter table public.persons enable row level security;
alter table public.unions enable row level security;
alter table public.issues enable row level security;
alter table public.person_issues enable row level security;
alter table public.events enable row level security;
alter table public.documents enable row level security;
alter table public.suggestions enable row level security;
alter table public.audit_log enable row level security;
alter table public.reminder_log enable row level security;  -- không có chính sách: chỉ máy chủ (chức năng nhắc giỗ) đọc/ghi

do $$
declare r record;
begin
  -- xóa các chính sách cũ (để chạy lại file này không bị trùng)
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
           and tablename in ('profiles','trees','tree_members','invites','share_links','persons','unions','issues','person_issues','events','documents','suggestions','audit_log')
  loop execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- Hồ sơ tài khoản: xem của mình và của người cùng cây
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid() or exists (
    select 1 from public.tree_members a join public.tree_members b on a.tree_id = b.tree_id
    where a.user_id = auth.uid() and b.user_id = profiles.id)
);
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Cây
create policy trees_select on public.trees for select to authenticated using (public.is_member(id) or created_by = auth.uid());
create policy trees_insert on public.trees for insert to authenticated with check (created_by = auth.uid());
create policy trees_update on public.trees for update to authenticated using (public.is_admin(id)) with check (public.is_admin(id));
create policy trees_delete on public.trees for delete to authenticated using (public.is_admin(id));

-- Thành viên cây: ai trong cây cũng xem được danh sách; chỉ quản trị thêm/sửa/xóa
create policy members_select on public.tree_members for select to authenticated using (public.is_member(tree_id));
create policy members_insert on public.tree_members for insert to authenticated with check (public.is_admin(tree_id));
create policy members_update on public.tree_members for update to authenticated using (public.is_admin(tree_id)) with check (public.is_admin(tree_id));
create policy members_delete on public.tree_members for delete to authenticated using (public.is_admin(tree_id) or user_id = auth.uid());

-- Lời mời, liên kết chia sẻ: chỉ quản trị
create policy invites_all on public.invites for all to authenticated using (public.is_admin(tree_id)) with check (public.is_admin(tree_id));
create policy share_all on public.share_links for all to authenticated using (public.is_admin(tree_id)) with check (public.is_admin(tree_id));

-- Dữ liệu gia phả: ĐỌC qua hàm get_tree() (có lọc quyền riêng tư); người sửa được đọc/ghi trực tiếp
create policy persons_edit_select on public.persons for select to authenticated using (public.can_edit(tree_id));
create policy persons_insert on public.persons for insert to authenticated with check (public.can_edit(tree_id));
create policy persons_update on public.persons for update to authenticated using (public.can_edit(tree_id)) with check (public.can_edit(tree_id));
create policy persons_delete on public.persons for delete to authenticated using (public.can_edit(tree_id));

create policy unions_select on public.unions for select to authenticated using (public.can_edit(tree_id));
create policy unions_insert on public.unions for insert to authenticated with check (public.can_edit(tree_id));
create policy unions_update on public.unions for update to authenticated using (public.can_edit(tree_id)) with check (public.can_edit(tree_id));
create policy unions_delete on public.unions for delete to authenticated using (public.can_edit(tree_id));

create policy issues_select on public.issues for select to authenticated using (public.is_member(tree_id));
create policy issues_write on public.issues for all to authenticated using (public.can_edit(tree_id)) with check (public.can_edit(tree_id));
create policy pissues_select on public.person_issues for select to authenticated using (
  exists (select 1 from public.issues i where i.id = issue_id and public.is_member(i.tree_id)));
create policy pissues_write on public.person_issues for all to authenticated using (
  exists (select 1 from public.issues i where i.id = issue_id and public.can_edit(i.tree_id)))
  with check (exists (select 1 from public.issues i join public.persons p on p.id = person_id
                      where i.id = issue_id and p.tree_id = i.tree_id and public.can_edit(i.tree_id)));

create policy events_select on public.events for select to authenticated using (public.is_member(tree_id));
create policy events_write on public.events for all to authenticated using (public.can_edit(tree_id)) with check (public.can_edit(tree_id));

create policy documents_select on public.documents for select to authenticated using (public.is_member(tree_id));
create policy documents_write on public.documents for all to authenticated using (public.can_edit(tree_id)) with check (public.can_edit(tree_id));

-- Góp ý: mọi thành viên gửi được; người gửi xem góp ý của mình; người sửa xem và duyệt tất cả
create policy sugg_select on public.suggestions for select to authenticated using (created_by = auth.uid() or public.can_edit(tree_id));
create policy sugg_insert on public.suggestions for insert to authenticated with check (
  public.is_member(tree_id) and created_by = auth.uid() and status = 'pending' and reviewed_by is null);
create policy sugg_update on public.suggestions for update to authenticated using (public.can_edit(tree_id)) with check (public.can_edit(tree_id));
create policy sugg_delete on public.suggestions for delete to authenticated using (public.can_edit(tree_id) or (created_by = auth.uid() and status = 'pending'));

-- Lịch sử: người sửa và quản trị xem được; không ai sửa/xóa
create policy audit_select on public.audit_log for select to authenticated using (public.can_edit(tree_id));

-- =====================================================================
--  KIỂM TRA TOÀN VẸN
-- =====================================================================
-- Cha/mẹ, hôn nhân, "tạm xếp dưới" phải cùng cây; không tạo vòng lặp tổ tiên
create or replace function public.persons_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare cur uuid; steps int := 0;
begin
  if new.parent_id is not null then
    if (select tree_id from persons where id = new.parent_id) is distinct from new.tree_id then
      raise exception 'Cha/mẹ phải thuộc cùng cây gia phả';
    end if;
    cur := new.parent_id;
    while cur is not null loop
      if cur = new.id then raise exception 'Không thể chọn: sẽ tạo vòng lặp (một người là tổ tiên của chính mình)'; end if;
      select parent_id into cur from persons where id = cur;
      steps := steps + 1;
      exit when steps > 1000;
    end loop;
  end if;
  if new.unplaced_under is not null and (select tree_id from persons where id = new.unplaced_under) is distinct from new.tree_id then
    raise exception 'Nhánh tạm xếp phải thuộc cùng cây gia phả';
  end if;
  if new.union_id is not null and not exists (select 1 from unions u where u.id = new.union_id and u.person_id = new.parent_id) then
    raise exception 'Cuộc hôn nhân được chọn không phải của cha/mẹ người này';
  end if;
  if tg_op = 'UPDATE' and new.tree_id <> old.tree_id then raise exception 'Không được chuyển người sang cây khác'; end if;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists persons_check on public.persons;
create trigger persons_check before insert or update on public.persons for each row execute function public.persons_check();

create or replace function public.same_tree_check() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'unions' then
    if (select tree_id from persons where id = new.person_id) is distinct from new.tree_id
       or (new.spouse_id is not null and (select tree_id from persons where id = new.spouse_id) is distinct from new.tree_id) then
      raise exception 'Vợ/chồng phải thuộc cùng cây gia phả';
    end if;
  else
    if new.person_id is not null and (select tree_id from persons where id = new.person_id) is distinct from new.tree_id then
      raise exception 'Người được gắn phải thuộc cùng cây gia phả';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists unions_check on public.unions;
create trigger unions_check before insert or update on public.unions for each row execute function public.same_tree_check();
drop trigger if exists events_check on public.events;
create trigger events_check before insert or update on public.events for each row execute function public.same_tree_check();
drop trigger if exists documents_check on public.documents;
create trigger documents_check before insert or update on public.documents for each row execute function public.same_tree_check();
drop trigger if exists suggestions_check on public.suggestions;
create trigger suggestions_check before insert or update on public.suggestions for each row execute function public.same_tree_check();

-- Không cho tự hạ quyền quản trị cuối cùng
create or replace function public.members_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare t uuid := coalesce(old.tree_id, new.tree_id);
begin
  if (tg_op = 'DELETE' and old.role = 'admin') or (tg_op = 'UPDATE' and old.role = 'admin' and new.role <> 'admin') then
    if exists (select 1 from trees where id = t) and
       (select count(*) from tree_members where tree_id = t and role = 'admin' and user_id <> old.user_id) = 0 then
      raise exception 'Cây gia phả phải còn ít nhất một quản trị viên';
    end if;
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists members_guard on public.tree_members;
create trigger members_guard before update or delete on public.tree_members for each row execute function public.members_guard();

-- Chỉ bật "bắt buộc xác thực 2 lớp" khi chính mình đang đăng nhập bằng 2 lớp (tránh tự khóa mình)
create or replace function public.trees_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.require_mfa and not coalesce(old.require_mfa, false) and coalesce(auth.jwt() ->> 'aal', '') <> 'aal2' then
    raise exception 'Hãy bật xác thực 2 lớp cho tài khoản của bạn và đăng nhập lại bằng mã 2 lớp trước khi bắt buộc cho cả cây';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trees_guard on public.trees;
create trigger trees_guard before insert or update on public.trees for each row execute function public.trees_guard();

-- Người tạo cây tự động là quản trị viên
create or replace function public.tree_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into tree_members (tree_id, user_id, role, added_by) values (new.id, new.created_by, 'admin', new.created_by)
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists tree_created on public.trees;
create trigger tree_created after insert on public.trees for each row execute function public.tree_created();

-- Tạo hồ sơ tài khoản khi đăng ký
create or replace function public.user_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.user_created();

-- =====================================================================
--  GHI LỊCH SỬ CHỈNH SỬA
-- =====================================================================
create or replace function public.audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare t uuid; rid uuid;
begin
  if tg_table_name = 'tree_members' and tg_op = 'UPDATE' then
    if old.role = new.role then return new; end if;  -- đổi cài đặt nhắc giỗ: không ghi lịch sử
  end if;
  if tg_table_name = 'trees' then t := coalesce(new.id, old.id);
  elsif tg_table_name = 'person_issues' then
    select tree_id into t from issues where id = coalesce(new.issue_id, old.issue_id);
  else t := coalesce(new.tree_id, old.tree_id); end if;
  if tg_table_name = 'tree_members' then rid := coalesce(new.user_id, old.user_id);
  elsif tg_table_name = 'person_issues' then rid := coalesce(new.person_id, old.person_id);
  else rid := coalesce(new.id, old.id); end if;
  insert into audit_log (tree_id, table_name, row_id, action, old_data, new_data)
  values (t, tg_table_name, rid, lower(tg_op),
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

do $$
declare tbl text;
begin
  foreach tbl in array array['trees','tree_members','persons','unions','issues','person_issues','events','documents'] loop
    execute format('drop trigger if exists audit_%1$s on public.%1$s', tbl);
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$s for each row execute function public.audit()', tbl);
  end loop;
end $$;

-- =====================================================================
--  HÀM ĐỌC CÂY GIA PHẢ (lọc quyền riêng tư phía máy chủ)
-- =====================================================================
create or replace function public.get_tree(p_tree uuid, p_share uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  role public.vai_tro := public.my_role(p_tree);
  t public.trees;
  mode text;          -- 'edit' | 'member' | 'full' | 'masked'
  show_living boolean;
  result jsonb;
begin
  select * into t from trees where id = p_tree;
  if not found then raise exception 'Không tìm thấy cây gia phả' using errcode = 'P0002'; end if;

  if role is not null then
    mode := case when public.can_edit(p_tree) then 'edit' else 'member' end;
  elsif p_share is not null then
    select s.mode into mode from share_links s
     where s.token = p_share and s.tree_id = p_tree and not s.revoked and (s.expires_at is null or s.expires_at > now());
  end if;
  if mode is null and t.public_mode <> 'off' then mode := t.public_mode; end if;
  if mode is null then raise exception 'Bạn không có quyền xem cây gia phả này' using errcode = '42501'; end if;

  show_living := mode in ('edit', 'full') or (mode = 'member' and t.viewers_see_living);

  with ps as (
    select p.*,
      (mode = 'edit') or (not p.is_hidden and (p.is_deceased or show_living)) as full_access
    from persons p where p.tree_id = p_tree
  )
  select jsonb_build_object(
    'tree', jsonb_build_object('id', t.id, 'name', t.name, 'description', t.description, 'public_mode', t.public_mode,
                               'viewers_see_living', t.viewers_see_living, 'require_mfa', t.require_mfa, 'intro', t.intro),
    'access', mode,
    'role', role,
    'my_reminder', (select jsonb_build_object('on', m.nhac_email, 'days', m.nhac_truoc) from tree_members m where m.tree_id = p_tree and m.user_id = auth.uid()),
    'persons', coalesce((select jsonb_agg(
        case when ps.full_access then
          to_jsonb(ps) - 'full_access' - 'created_by' - 'updated_by'
        else
          jsonb_build_object('id', ps.id, 'full_name', ps.full_name, 'gender', ps.gender, 'is_deceased', ps.is_deceased,
            'parent_id', ps.parent_id, 'union_id', ps.union_id, 'is_adopted', ps.is_adopted, 'birth_order', ps.birth_order,
            'unplaced_under', ps.unplaced_under, 'branch_no', ps.branch_no, 'branch_label', ps.branch_label,
            'is_hidden', ps.is_hidden, 'restricted', true)
        end order by ps.birth_order nulls last, ps.created_at) from ps), '[]'::jsonb),
    'unions', coalesce((select jsonb_agg(
        case when ps.full_access then to_jsonb(u)
        else jsonb_build_object('id', u.id, 'person_id', u.person_id, 'label', u.label, 'order_no', u.order_no, 'restricted', true) end
        order by u.order_no) from unions u join ps on ps.id = u.person_id), '[]'::jsonb),
    'issues', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'no', i.no, 'content', i.content, 'status', i.status, 'resolution', i.resolution,
        'person_ids', coalesce((select jsonb_agg(pi.person_id) from person_issues pi where pi.issue_id = i.id), '[]'::jsonb)) order by i.no)
        from issues i where i.tree_id = p_tree and (mode in ('edit', 'member', 'full'))), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(to_jsonb(e) order by e.month, e.day) from events e
        where e.tree_id = p_tree and (mode in ('edit', 'member', 'full'))), '[]'::jsonb),
    'documents', coalesce((select jsonb_agg(to_jsonb(d) order by d.created_at) from documents d
        where d.tree_id = p_tree and (mode in ('edit', 'member') or (d.is_public and d.url is not null))), '[]'::jsonb)
  ) into result;
  return result;
end $$;

-- Danh sách cây của tôi
create or replace function public.my_trees() returns table (id uuid, name text, role public.vai_tro, persons bigint)
language sql stable security definer set search_path = public as $$
  select t.id, t.name, m.role, (select count(*) from persons p where p.tree_id = t.id)
  from trees t join tree_members m on m.tree_id = t.id and m.user_id = auth.uid()
  order by t.created_at
$$;

-- Nhận lời mời
create or replace function public.accept_invite(p_token uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare inv invites; my_email text;
begin
  if auth.uid() is null then raise exception 'Cần đăng nhập để nhận lời mời'; end if;
  select * into inv from invites where token = p_token for update;
  if not found or inv.revoked then raise exception 'Lời mời không tồn tại hoặc đã bị hủy'; end if;
  if inv.accepted_at is not null then raise exception 'Lời mời này đã được sử dụng'; end if;
  if inv.expires_at < now() then raise exception 'Lời mời đã hết hạn'; end if;
  select email into my_email from auth.users where id = auth.uid();
  if inv.email is not null and lower(inv.email) <> lower(my_email) then
    raise exception 'Lời mời này dành cho địa chỉ email khác (%).', inv.email;
  end if;
  insert into tree_members (tree_id, user_id, role, added_by) values (inv.tree_id, auth.uid(), inv.role, inv.created_by)
  on conflict (tree_id, user_id) do update set role =
    case when tree_members.role = 'admin' then 'admin'::vai_tro
         when tree_members.role = 'editor' and excluded.role = 'viewer' then 'editor'::vai_tro
         else excluded.role end;
  update invites set accepted_by = auth.uid(), accepted_at = now() where id = inv.id;
  return inv.tree_id;
end $$;

-- Xem trước lời mời (tên cây, vai trò) trước khi đăng nhập
create or replace function public.invite_info(p_token uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('tree_name', t.name, 'role', i.role, 'email', i.email,
    'valid', not i.revoked and i.accepted_at is null and i.expires_at > now())
  from invites i join trees t on t.id = i.tree_id where i.token = p_token
$$;

-- Danh sách thành viên kèm email (cho quản trị)
create or replace function public.tree_members_list(p_tree uuid) returns table (user_id uuid, email text, display_name text, role public.vai_tro, added_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_member(p_tree) then raise exception 'Không có quyền'; end if;
  return query select m.user_id, case when public.is_admin(p_tree) or m.user_id = auth.uid() then pr.email end, pr.display_name, m.role, m.added_at
    from tree_members m left join profiles pr on pr.id = m.user_id where m.tree_id = p_tree order by m.added_at;
end $$;

-- Duyệt góp ý: áp dụng các trường đề xuất (chỉ các trường được phép)
create or replace function public.review_suggestion(p_id uuid, p_approve boolean, p_note text default null, p_apply boolean default true) returns void
language plpgsql security definer set search_path = public as $$
declare s suggestions; allowed text[] := array['full_name','other_names','gender','is_deceased','birth_date','death_date','death_anniv',
  'hometown','occupation','burial','biography','notes','birth_order','is_adopted']; k text; newp uuid; prop jsonb;
begin
  select * into s from suggestions where id = p_id for update;
  if not found then raise exception 'Không tìm thấy góp ý'; end if;
  if not public.can_edit(s.tree_id) then raise exception 'Chỉ người sửa dữ liệu mới duyệt được góp ý'; end if;
  if s.status <> 'pending' then raise exception 'Góp ý này đã được xử lý'; end if;
  if p_approve and p_apply and s.proposed is not null then
    prop := s.proposed;
    if s.kind = 'them' then
      insert into persons (tree_id, full_name, parent_id) values (s.tree_id, coalesce(prop ->> 'full_name', 'Chưa có tên'), nullif(prop ->> 'parent_id', '')::uuid)
      returning id into newp;
      update suggestions set person_id = newp where id = p_id;
      s.person_id := newp;
    end if;
    if s.person_id is not null then
      foreach k in array allowed loop
        if prop ? k then
          execute format('update persons set %I = ($1 ->> %L)::%s where id = $2', k, k,
            case when k in ('is_deceased','is_adopted') then 'boolean' when k = 'birth_order' then 'int' else 'text' end)
          using prop, s.person_id;
        end if;
      end loop;
    end if;
  end if;
  update suggestions set status = case when p_approve then 'approved' else 'rejected' end,
    reviewed_by = auth.uid(), reviewed_at = now(), review_note = p_note where id = p_id;
end $$;

-- Khôi phục một hồ sơ từ lịch sử (bản trước khi sửa hoặc trước khi xóa)
create or replace function public.restore_person(p_audit_id bigint) returns uuid
language plpgsql security definer set search_path = public as $$
declare a audit_log; r persons;
begin
  select * into a from audit_log where id = p_audit_id and table_name = 'persons';
  if not found or a.old_data is null then raise exception 'Không có bản cũ để khôi phục'; end if;
  if not public.is_admin(a.tree_id) then raise exception 'Chỉ quản trị viên mới khôi phục được'; end if;
  r := jsonb_populate_record(null::persons, a.old_data);
  if exists (select 1 from persons where id = r.id) then
    update persons set full_name = r.full_name, other_names = r.other_names, gender = r.gender, is_deceased = r.is_deceased,
      birth_date = r.birth_date, death_date = r.death_date, death_anniv = r.death_anniv, hometown = r.hometown,
      occupation = r.occupation, burial = r.burial, biography = r.biography, notes = r.notes, avatar_path = r.avatar_path,
      parent_id = case when exists (select 1 from persons where id = r.parent_id) then r.parent_id end,
      is_adopted = r.is_adopted, birth_order = r.birth_order, branch_no = r.branch_no, branch_label = r.branch_label,
      is_hidden = r.is_hidden, dispute_note = r.dispute_note
    where id = r.id;
  else
    if r.parent_id is not null and not exists (select 1 from persons where id = r.parent_id) then r.parent_id := null; end if;
    if r.unplaced_under is not null and not exists (select 1 from persons where id = r.unplaced_under) then r.unplaced_under := null; end if;
    r.union_id := null;
    insert into persons select r.*;
  end if;
  return r.id;
end $$;

-- Thành viên tự bật / tắt email nhắc giỗ của mình
create or replace function public.set_my_reminder(p_tree uuid, p_on boolean, p_days int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_days is null or p_days < 0 or p_days > 30 then raise exception 'Số ngày nhắc trước phải từ 0 đến 30'; end if;
  update tree_members set nhac_email = p_on, nhac_truoc = p_days where tree_id = p_tree and user_id = auth.uid();
  if not found then raise exception 'Bạn không phải thành viên của cây này'; end if;
end $$;

-- Quyền thực thi hàm
revoke all on function public.get_tree(uuid, uuid) from public;
grant execute on function public.get_tree(uuid, uuid) to anon, authenticated;
grant execute on function public.invite_info(uuid) to anon, authenticated;
revoke all on function public.accept_invite(uuid) from public, anon;
grant execute on function public.accept_invite(uuid) to authenticated;
revoke all on function public.my_trees() from public, anon;
grant execute on function public.my_trees() to authenticated;
revoke all on function public.tree_members_list(uuid) from public, anon;
grant execute on function public.tree_members_list(uuid) to authenticated;
revoke all on function public.review_suggestion(uuid, boolean, text, boolean) from public, anon;
grant execute on function public.review_suggestion(uuid, boolean, text, boolean) to authenticated;
revoke all on function public.set_my_reminder(uuid, boolean, int) from public, anon;
grant execute on function public.set_my_reminder(uuid, boolean, int) to authenticated;
revoke all on function public.restore_person(bigint) from public, anon;
grant execute on function public.restore_person(bigint) to authenticated;

-- =====================================================================
--  KHO LƯU TRỮ TÀI LIỆU (Storage) – thư mục đầu tiên là mã cây: <tree_id>/...
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('tai-lieu', 'tai-lieu', false, 20971520)
on conflict (id) do update set public = false, file_size_limit = 20971520;

drop policy if exists tai_lieu_select on storage.objects;
drop policy if exists tai_lieu_insert on storage.objects;
drop policy if exists tai_lieu_update on storage.objects;
drop policy if exists tai_lieu_delete on storage.objects;
create policy tai_lieu_select on storage.objects for select to authenticated using (
  bucket_id = 'tai-lieu' and public.is_member(((storage.foldername(name))[1])::uuid));
create policy tai_lieu_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'tai-lieu' and public.can_edit(((storage.foldername(name))[1])::uuid));
create policy tai_lieu_update on storage.objects for update to authenticated using (
  bucket_id = 'tai-lieu' and public.can_edit(((storage.foldername(name))[1])::uuid));
create policy tai_lieu_delete on storage.objects for delete to authenticated using (
  bucket_id = 'tai-lieu' and public.can_edit(((storage.foldername(name))[1])::uuid));
