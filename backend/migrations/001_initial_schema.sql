-- NIRVIGHNA PostgreSQL / Supabase Initial Schema
-- Run in Supabase SQL Editor or via migration runner.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'kn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. User Preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'en' check (language in ('en', 'hi', 'kn')),
  reduced_motion boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 3. Cases
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  case_ref text unique not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'open' check (status in ('open', 'in_review', 'archived')),
  overall_assessment text not null default 'unverified' check (overall_assessment in ('low', 'suspicious', 'high', 'unverified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_cases_user_id on public.cases(user_id);

-- 4. Evidence (Original evidence kept separate from extracted/AI outputs)
create table if not exists public.evidence (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  evidence_type text not null check (evidence_type in ('url', 'message', 'payment', 'audio', 'identity', 'image', 'text')),
  original_content text,
  storage_path text,
  original_filename text,
  mime_type text,
  file_size_bytes bigint,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_evidence_case_id on public.evidence(case_id);
create index if not exists idx_evidence_user_id on public.evidence(user_id);

-- 5. Analysis Results
create table if not exists public.analysis_results (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.cases(id) on delete cascade,
  evidence_id uuid references public.evidence(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  module_name text not null,
  status text not null,
  risk_level text not null default 'unverified' check (risk_level in ('low', 'suspicious', 'high', 'unverified')),
  output_language text not null default 'en' check (output_language in ('en', 'hi', 'kn')),
  structured_output jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_analysis_case_id on public.analysis_results(case_id);
create index if not exists idx_analysis_user_id on public.analysis_results(user_id);

-- 6. Extracted Entities
create table if not exists public.extracted_entities (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  evidence_id uuid references public.evidence(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null,
  entity_value text not null,
  verification_status text not null default 'unverified',
  created_at timestamptz not null default now()
);
create index if not exists idx_entities_case_id on public.extracted_entities(case_id);

-- 7. Investigation Findings
create table if not exists public.investigation_findings (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  finding_category text not null check (finding_category in ('verified_fact', 'suspicious_indicator', 'ai_interpretation', 'unverified_claim', 'contradiction', 'missing_info')),
  source_module text not null,
  evidence_refs uuid[] not null default '{}',
  title text not null,
  explanation text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_findings_case_id on public.investigation_findings(case_id);

-- 8. Investigation Relationships
create table if not exists public.investigation_relationships (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  source_evidence_id uuid not null references public.evidence(id) on delete cascade,
  target_evidence_id uuid not null references public.evidence(id) on delete cascade,
  relationship_type text not null,
  explanation text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_relationships_case_id on public.investigation_relationships(case_id);

-- 9. Complaint Drafts
create table if not exists public.complaint_drafts (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.cases(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  fraud_category text not null,
  language text not null default 'en' check (language in ('en', 'hi', 'kn')),
  draft_text text not null,
  recommended_channels jsonb not null default '[]'::jsonb,
  status text not null default 'draft_prepared',
  created_at timestamptz not null default now()
);
create index if not exists idx_complaints_user_id on public.complaint_drafts(user_id);

-- 10. Case Events (Audit / Timeline)
create table if not exists public.case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  description text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_case_events_case_id on public.case_events(case_id);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.cases enable row level security;
alter table public.evidence enable row level security;
alter table public.analysis_results enable row level security;
alter table public.extracted_entities enable row level security;
alter table public.investigation_findings enable row level security;
alter table public.investigation_relationships enable row level security;
alter table public.complaint_drafts enable row level security;
alter table public.case_events enable row level security;

-- RLS Policies: Strict user ownership
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own cases" on public.cases
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own evidence" on public.evidence
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own analysis_results" on public.analysis_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own extracted_entities" on public.extracted_entities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own investigation_findings" on public.investigation_findings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own investigation_relationships" on public.investigation_relationships
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own complaint_drafts" on public.complaint_drafts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own case_events" on public.case_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Private Storage Bucket for Evidence (never public)
insert into storage.buckets (id, name, public)
values ('nirvighna-evidence', 'nirvighna-evidence', false)
on conflict (id) do nothing;

create policy "Users access own evidence objects" on storage.objects
  for all using (
    bucket_id = 'nirvighna-evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'nirvighna-evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
