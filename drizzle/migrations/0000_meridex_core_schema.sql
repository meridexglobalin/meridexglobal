
-- ============ ROLES & PROFILES ============
create type public.app_role as enum ('admin', 'editor');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','editor'))
$$;

create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id or public.has_role(auth.uid(),'admin'));
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Admins grant roles" on public.user_roles for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "Admins revoke roles" on public.user_roles for delete to authenticated using (public.has_role(auth.uid(),'admin') and user_id <> auth.uid());

-- Server-managed allowlist: role is granted only after the email is verified
create table public.admin_allowlist (
  email text primary key check (email = lower(email)),
  role public.app_role not null default 'editor',
  note text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.admin_allowlist to authenticated;
grant all on public.admin_allowlist to service_role;
alter table public.admin_allowlist enable row level security;
create policy "Admins manage allowlist" on public.admin_allowlist for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create or replace function public.handle_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.profiles (id, email, display_name)
    values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)))
    on conflict (id) do nothing;
  end if;
  if new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role)
    select new.id, a.role from public.admin_allowlist a where a.email = lower(new.email)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_auth_user();
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row when (new.email_confirmed_at is not null and old.email_confirmed_at is null)
  execute function public.handle_auth_user();

create or replace function public.handle_allowlist_insert()
returns trigger language plpgsql security definer set search_path = public, auth as $$
begin
  insert into public.user_roles (user_id, role)
  select u.id, new.role from auth.users u
  where lower(u.email) = new.email and u.email_confirmed_at is not null
  on conflict do nothing;
  return new;
end;
$$;
create trigger on_allowlist_insert after insert on public.admin_allowlist
  for each row execute function public.handle_allowlist_insert();

insert into public.admin_allowlist (email, role, note) values ('meridexglobal.in@gmail.com', 'admin', 'Primary administrator');

-- ============ HELPERS ============
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  label text,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;
create policy "Staff read audit log" on public.audit_log for select to authenticated using (public.is_staff(auth.uid()));

create or replace function public.write_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  r := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into public.audit_log (actor_id, action, entity, entity_id, label)
  values (auth.uid(), lower(tg_op), tg_table_name, r->>'id',
          left(coalesce(r->>'title', r->>'name', r->>'question', r->>'label', r->>'key', r->>'full_name', r->>'slug', ''), 120));
  return null;
end; $$;

-- ============ SETTINGS ============
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins write settings" on public.site_settings for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- ============ NAVIGATION ============
create table public.nav_items (
  id uuid primary key default gen_random_uuid(),
  location text not null default 'header' check (location in ('header','footer')),
  label text not null,
  href text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create or replace function public.validate_nav_item()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.href ~* '(^|/)admin' then raise exception 'Admin links cannot be added to public navigation'; end if;
  return new;
end; $$;
create trigger nav_items_validate before insert or update on public.nav_items for each row execute function public.validate_nav_item();

-- ============ CONTENT TABLES ============
create table public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  label text not null,
  eyebrow text, title text, description text,
  primary_label text, primary_href text,
  secondary_label text, secondary_href text,
  image_url text,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  eyebrow text, title text not null, subtitle text,
  image_url text, mobile_image_url text, image_alt text,
  primary_label text, primary_href text,
  secondary_label text, secondary_href text,
  duration_ms int not null default 7000 check (duration_ms between 3000 and 20000),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid references public.product_categories(id) on delete set null,
  short_description text,
  description text,
  featured_image text,
  image_alt text,
  origin text, varieties text, grades text,
  specifications jsonb not null default '[]'::jsonb,
  packaging text, moq text, availability text,
  brochure_url text,
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  seo_title text, seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_status_idx on public.products (status, sort_order);
create index products_category_idx on public.products (category_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuing_authority text,
  description text,
  logo_url text,
  certificate_number text,
  expiry_date date,
  document_url text,
  verification_url text,
  is_verified boolean not null default false,
  is_published boolean not null default false,
  verified_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create or replace function public.validate_certification()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.is_published and not new.is_verified then
    raise exception 'A certificate must be verified before it can be published';
  end if;
  if new.is_verified and (old is null or not old.is_verified) then new.verified_at = now(); end if;
  if not new.is_verified then new.verified_at = null; end if;
  return new;
end; $$;
create trigger certifications_validate before insert or update on public.certifications for each row execute function public.validate_certification();

create table public.explore_cards (
  id uuid primary key default gen_random_uuid(),
  eyebrow text, title text not null, description text,
  button_label text, href text, image_url text, image_alt text,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.process_steps (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text,
  icon text not null default 'clipboard',
  is_enabled boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.directors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null default 'Director',
  bio text, photo_url text, linkedin_url text,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.features (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text,
  icon text not null default 'sparkles',
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null, answer text not null,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  eyebrow text, intro text, body text,
  data jsonb not null default '{}'::jsonb,
  image_url text,
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.seo_metadata (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  title text, description text, og_image text, canonical_url text,
  noindex boolean not null default false,
  in_sitemap boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  storage_path text,
  filename text,
  mime_type text,
  size_bytes bigint,
  kind text not null default 'image',
  alt text,
  uploaded_by uuid,
  created_at timestamptz not null default now()
);

-- ============ GRANTS / RLS FOR CONTENT ============
do $$
declare t text;
begin
  foreach t in array array['nav_items','homepage_sections','hero_slides','product_categories','products','product_images','certifications','explore_cards','process_steps','directors','features','faqs','pages','seo_metadata','media_assets']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Staff read all" on public.%I for select to authenticated using (public.is_staff(auth.uid()))', t);
    execute format('create policy "Staff insert" on public.%I for insert to authenticated with check (public.is_staff(auth.uid()))', t);
    execute format('create policy "Staff update" on public.%I for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()))', t);
    execute format('create policy "Staff delete" on public.%I for delete to authenticated using (public.is_staff(auth.uid()))', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.write_audit()', t || '_audit', t);
  end loop;
  foreach t in array array['nav_items','homepage_sections','hero_slides','product_categories','products','certifications','explore_cards','process_steps','directors','features','faqs','pages','seo_metadata']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

create policy "Public read visible nav" on public.nav_items for select to anon, authenticated using (is_visible);
create policy "Public read visible sections" on public.homepage_sections for select to anon, authenticated using (is_visible);
create policy "Public read active slides" on public.hero_slides for select to anon, authenticated using (is_active);
create policy "Public read published categories" on public.product_categories for select to anon, authenticated using (is_published);
create policy "Public read published products" on public.products for select to anon, authenticated using (status = 'published');
create policy "Public read images of published products" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy "Public read verified published certs" on public.certifications for select to anon, authenticated using (is_published and is_verified);
create policy "Public read visible explore" on public.explore_cards for select to anon, authenticated using (is_visible);
create policy "Public read enabled steps" on public.process_steps for select to anon, authenticated using (is_enabled);
create policy "Public read visible directors" on public.directors for select to anon, authenticated using (is_visible);
create policy "Public read visible features" on public.features for select to anon, authenticated using (is_visible);
create policy "Public read published faqs" on public.faqs for select to anon, authenticated using (is_published);
create policy "Public read published pages" on public.pages for select to anon, authenticated using (status = 'published');
create policy "Public read seo" on public.seo_metadata for select to anon, authenticated using (true);
-- media_assets: staff only (no public policy); files are served from storage

create trigger site_settings_audit after insert or update or delete on public.site_settings for each row execute function public.write_audit();

-- ============ ENQUIRIES (private) ============
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company_name text,
  email text not null,
  phone text,
  country text not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text,
  quantity text,
  packaging text,
  destination text,
  message text,
  consent boolean not null default false,
  source_page text,
  status text not null default 'new' check (status in ('new','contacted','quotation_sent','negotiating','closed','archived')),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status);
create index enquiries_ip_idx on public.enquiries (ip_hash, created_at);
grant select, update, delete on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;
create policy "Admins read enquiries" on public.enquiries for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins update enquiries" on public.enquiries for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "Admins delete enquiries" on public.enquiries for delete to authenticated using (public.has_role(auth.uid(),'admin'));
create trigger enquiries_touch before update on public.enquiries for each row execute function public.touch_updated_at();

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid,
  author_email text,
  note text not null check (char_length(note) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id, created_at);
grant select, insert, delete on public.enquiry_notes to authenticated;
grant all on public.enquiry_notes to service_role;
alter table public.enquiry_notes enable row level security;
create policy "Admins read notes" on public.enquiry_notes for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins add notes" on public.enquiry_notes for insert to authenticated with check (public.has_role(auth.uid(),'admin') and author_id = auth.uid());
create policy "Admins delete notes" on public.enquiry_notes for delete to authenticated using (public.has_role(auth.uid(),'admin'));
