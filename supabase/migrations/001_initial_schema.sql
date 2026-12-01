-- Autoikigai Intern Portal Schema
-- Run this migration to set up the database

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null unique,
  college text,
  github_url text,
  portfolio_url text,
  interests text[] default '{}',
  motivation text,
  role text not null default 'applicant' check (role in ('applicant', 'intern', 'admin')),
  application_status text not null default 'pending' check (application_status in ('pending', 'approved', 'rejected', 'active', 'completed')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Cohorts table (groups of interns)
create table if not exists public.cohorts (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  start_date date not null,
  end_date date not null,
  max_interns integer default 10,
  status text not null default 'upcoming' check (status in ('upcoming', 'active', 'completed')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enrollments (links interns to cohorts)
create table if not exists public.enrollments (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references public.profiles(id) on delete cascade not null,
  cohort_id uuid references public.cohorts(id) on delete cascade not null,
  status text not null default 'enrolled' check (status in ('enrolled', 'active', 'completed', 'dropped')),
  enrolled_at timestamptz default now(),
  started_at timestamptz,
  completed_at timestamptz,
  unique(profile_id, cohort_id)
);

-- Projects (what interns work on)
create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null,
  brief_url text,
  resources_url text,
  duration_days integer not null default 14,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Milestones (steps within a project)
create table if not exists public.milestones (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  title text not null,
  description text not null,
  instructions text,
  resources text,
  submission_requirements text,
  day_start integer not null,
  day_end integer not null,
  order_index integer not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Milestone submissions
create table if not exists public.submissions (
  id uuid primary key default uuid_generate_v4(),
  enrollment_id uuid references public.enrollments(id) on delete cascade not null,
  milestone_id uuid references public.milestones(id) on delete cascade not null,
  github_url text,
  demo_url text,
  explanation text,
  video_url text,
  attachments jsonb default '[]',
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'approved', 'revision_requested')),
  submitted_at timestamptz default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  feedback text,
  unique(enrollment_id, milestone_id)
);

-- Certificates
create table if not exists public.certificates (
  id uuid primary key default uuid_generate_v4(),
  certificate_id text unique not null, -- Human-readable ID like "AIKI-2026-0001"
  profile_id uuid references public.profiles(id) on delete cascade not null,
  enrollment_id uuid references public.enrollments(id) on delete cascade,
  type text not null check (type in ('build_lab', 'internship')),
  title text not null,
  project_title text,
  description text,
  issue_date date not null default current_date,
  participation_start date not null,
  participation_end date not null,
  signatory_name text not null default 'Laksh Pujary',
  signatory_title text not null default 'Founder, Autoikigai',
  status text not null default 'active' check (status in ('active', 'revoked')),
  revoked_at timestamptz,
  revoked_reason text,
  pdf_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Row Level Security policies

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.cohorts enable row level security;
alter table public.enrollments enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.submissions enable row level security;
alter table public.certificates enable row level security;

-- Profiles: users can read/update their own, admins can read/update all
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Admins can view all profiles" on public.profiles
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update all profiles" on public.profiles
  for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Cohorts: readable by all authenticated, writable by admins
create policy "Authenticated users can view cohorts" on public.cohorts
  for select using (auth.role() = 'authenticated');

create policy "Admins can manage cohorts" on public.cohorts
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Enrollments: users can view their own, admins can manage all
create policy "Users can view own enrollments" on public.enrollments
  for select using (profile_id = auth.uid());

create policy "Admins can manage enrollments" on public.enrollments
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Projects: readable by authenticated users
create policy "Authenticated users can view projects" on public.projects
  for select using (auth.role() = 'authenticated');

create policy "Admins can manage projects" on public.projects
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Milestones: readable by authenticated users
create policy "Authenticated users can view milestones" on public.milestones
  for select using (auth.role() = 'authenticated');

create policy "Admins can manage milestones" on public.milestones
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Submissions: users can manage their own, admins can manage all
create policy "Users can view own submissions" on public.submissions
  for select using (
    enrollment_id in (select id from public.enrollments where profile_id = auth.uid())
  );

create policy "Users can insert own submissions" on public.submissions
  for insert with check (
    enrollment_id in (select id from public.enrollments where profile_id = auth.uid())
  );

create policy "Users can update own submissions" on public.submissions
  for update using (
    enrollment_id in (select id from public.enrollments where profile_id = auth.uid())
  );

create policy "Admins can manage all submissions" on public.submissions
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Certificates: users can view their own, public can verify by certificate_id
create policy "Users can view own certificates" on public.certificates
  for select using (profile_id = auth.uid());

create policy "Admins can manage certificates" on public.certificates
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Public certificate verification (anon can read specific fields)
create policy "Anyone can verify certificates" on public.certificates
  for select using (true);

-- Functions

-- Auto-update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply to all tables
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger cohorts_updated_at before update on public.cohorts
  for each row execute function public.handle_updated_at();

create trigger projects_updated_at before update on public.projects
  for each row execute function public.handle_updated_at();

create trigger milestones_updated_at before update on public.milestones
  for each row execute function public.handle_updated_at();

create trigger submissions_updated_at before update on public.submissions
  for each row execute function public.handle_updated_at();

create trigger certificates_updated_at before update on public.certificates
  for each row execute function public.handle_updated_at();

-- Generate certificate ID
create or replace function public.generate_certificate_id()
returns trigger as $$
declare
  year_part text;
  seq_num integer;
  new_id text;
begin
  year_part := extract(year from current_date)::text;
  
  select coalesce(max(
    case 
      when certificate_id ~ ('^AIKI-' || year_part || '-[0-9]+$')
      then substring(certificate_id from '[0-9]+$')::integer
      else 0
    end
  ), 0) + 1 into seq_num
  from public.certificates;
  
  new_id := 'AIKI-' || year_part || '-' || lpad(seq_num::text, 4, '0');
  new.certificate_id := new_id;
  
  return new;
end;
$$ language plpgsql;

create trigger certificates_generate_id before insert on public.certificates
  for each row execute function public.generate_certificate_id();

-- Indexes for performance
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_application_status on public.profiles(application_status);
create index if not exists idx_enrollments_profile on public.enrollments(profile_id);
create index if not exists idx_enrollments_cohort on public.enrollments(cohort_id);
create index if not exists idx_submissions_enrollment on public.submissions(enrollment_id);
create index if not exists idx_submissions_milestone on public.submissions(milestone_id);
create index if not exists idx_certificates_profile on public.certificates(profile_id);
create index if not exists idx_certificates_certificate_id on public.certificates(certificate_id);
