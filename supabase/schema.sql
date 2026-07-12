-- Run this once in your Supabase project's SQL Editor.
-- Dashboard: your project > SQL Editor > New query > paste this whole file > Run.

-- ============ PROFILES (links auth users to a role) ============
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

-- ============ MATERIAL CATEGORIES + PRICES ============
create table if not exists materials (
  id text primary key,
  name text not null,
  unit text not null,
  category text not null,
  price numeric not null default 0,
  previous_price numeric not null default 0,
  updated_at timestamptz default now()
);

alter table materials enable row level security;

create policy "Anyone can read materials" on materials
  for select using (true);

create policy "Only admins can write materials" on materials
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ============ BUSINESSES ============
create table if not exists businesses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category text not null check (category in ('Dealer','Contractor','Architect')),
  subcategory text,
  location text,
  phone text,
  whatsapp text,
  description text,
  rating numeric default 4.5,
  verified boolean default false,
  premium boolean default false,
  status text default 'active' check (status in ('pending','active','suspended')),
  created_at timestamptz default now()
);

alter table businesses enable row level security;

create policy "Anyone can read active businesses" on businesses
  for select using (status = 'active' or exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Only admins can write businesses" on businesses
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ============ LEADS (quote requests + inventory enquiries) ============
create table if not exists leads (
  id uuid default gen_random_uuid() primary key,
  type text not null default 'business' check (type in ('business','inventory')),
  business_id uuid references businesses(id) on delete set null,
  business_name text,
  name text not null,
  phone text not null,
  message text,
  status text default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz default now()
);

alter table leads enable row level security;

create policy "Anyone can submit a lead" on leads
  for insert with check (true);

create policy "Only admins can read leads" on leads
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Only admins can update leads" on leads
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ============ SEED DATA ============
insert into materials (id, name, unit, category, price, previous_price) values
  ('cement','Cement (OPC 43)','bag (50kg)','Cement & Steel',385,378),
  ('steel','TMT Steel','quintal','Cement & Steel',5650,5720),
  ('bricks','Red Bricks','1000 pcs','Cement & Steel',6200,6200),
  ('sand','River Sand','trolley','Cement & Steel',4800,4600),
  ('aggregate','Stone Aggregate','trolley','Cement & Steel',3900,3900),
  ('tiles','Vitrified Tiles','sqft','Tiles & Sanitary',42,45),
  ('sanitary','Sanitaryware Set','set','Tiles & Sanitary',8500,8500),
  ('paint','Emulsion Paint','20L drum','Paint & Finishing',4200,4100),
  ('pvc','PVC Pipes','20ft pipe','Plumbing',320,310),
  ('wire','Electrical Wire (Copper)','90m coil','Electrical',2600,2550),
  ('tools','Basic Tool Kit','kit','Hardware',1500,1500),
  ('safety','Safety Helmet & Gear','set','Safety Equipment',650,650),
  ('labour','Mason Labour','per day','Labour',850,800)
on conflict (id) do nothing;

insert into businesses (name, category, subcategory, location, phone, whatsapp, description, rating, verified, premium) values
  ('Verma Steel & Cement Traders','Dealer','Cement & Steel','Model Town','9050809772','9050809772','Wholesale supplier of TMT steel, cement, and building hardware for over 15 years.',4.6,true,true),
  ('Arya Construction Co.','Contractor','Residential Builder','Sector 14','9812345670','9812345670','Turnkey home construction, 40+ projects delivered.',4.8,true,false),
  ('Studio Nirman Architects','Architect','Residential Design','Civil Lines','9876543210','9876543210','Vastu-compliant modern home design, 3D visualization, and site supervision.',4.9,true,true)
on conflict do nothing;

-- ============ AFTER RUNNING THIS FILE ============
-- 1. Go to Authentication > Users, create yourself a user (email + password).
-- 2. In SQL editor run:
--    insert into profiles (id, role) values ('YOUR-USER-UUID-HERE', 'admin');
--    (copy the UUID from the Authentication > Users list)
-- 3. That account can now log in at /admin/login and see the admin panel.
--    Everyone else only ever sees the public site — there is no admin link anywhere in the nav.
