/**
 * SLATE Supabase PostgreSQL Migration Schemas
 * Features auto-register triggers, relational tables, and row-level security (RLS) policies.
 */

export const PUBLIC_SCHEMAS = [
  {
    name: "00_sa_education_hierarchy_schema",
    description: "South African Multi-SaaS Hierarchy: Provinces, Districts, isolated EMIS Schools",
    sql: `-- Enable UUID-OSSP
create extension if not exists "uuid-ossp";

-- 1. Create Provinces Table (National Level)
create table public.provinces (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  code varchar(4) not null unique, -- GP, WC, KZN, FS, etc.
  capital text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Districts Table (Provincial Level Subdivision)
create table public.districts (
  id uuid default gen_random_uuid() primary key,
  province_id uuid references public.provinces(id) on delete cascade not null,
  name text not null,
  district_code varchar(10) not null unique, -- e.g. GDE-EAST
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create Schools Table (Isolated Tenants)
create table public.schools (
  id uuid default gen_random_uuid() primary key,
  district_id uuid references public.districts(id) on delete cascade not null,
  province_id uuid references public.provinces(id) on delete cascade not null,
  emis_number varchar(15) not null unique, -- SA unique school tracker
  name text not null,
  level text not null check (level in ('Primary', 'Secondary', 'Combined')),
  quintile integer check (quintile between 1 and 5), -- SA funding quintile index
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Core SaaS Tables
alter table public.provinces enable row level security;
alter table public.districts enable row level security;
alter table public.schools enable row level security;

-- Universal Reads for authenticated, strict writes for upper-management
create policy "Authenticated users can read provinces" 
  on public.provinces for select to authenticated using (true);

create policy "Authenticated users can read districts" 
  on public.districts for select to authenticated using (true);

-- Schools isolation: Only view schools in your same province/district or if matching school_id, admin can see all
create policy "Users can view their own school or higher hierarchy"
  on public.schools for select to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and (
        profiles.role = 'admin' or
        profiles.school_id = schools.id or
        (profiles.role = 'provincial_admin' and profiles.province_id = schools.province_id) or
        (profiles.role = 'district_admin' and profiles.district_id = schools.district_id)
      )
    )
  );

create policy "Only provincial admins or super admins can create schools"
  on public.schools for all to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and (profiles.role = 'admin' or profiles.role = 'provincial_admin')
    )
  );`
  },
  {
    name: "01_profiles_schema",
    description: "Multi-Tenant Profiles Table and Supabase Auth Integration Trigger",
    sql: `-- Define User Role Enum with advanced SaaS levels
create type user_role as enum ('learner', 'teacher', 'parent', 'admin', 'provincial_admin', 'district_admin', 'school_admin');

-- Create Public Profiles Table linked to Supabase Auth.users with absolute data isolation properties
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  full_name text not null,
  role user_role not null default 'learner',
  avatar_url text,
  province_id uuid references public.provinces(id) on delete set null,
  district_id uuid references public.districts(id) on delete set null,
  school_id uuid references public.schools(id) on delete set null,
  student_number text,
  subject_specialties text[],
  phone_number text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies for Profiles Table - STRICT SAAS TENANT BOUNDARIES
-- Teachers and learners from School A can NEVER view or search profiles from School B!
create policy "Strict Tenant-Isolated Profile Selection Query"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid() or
    exists (
      select 1 from public.profiles viewer
      where viewer.id = auth.uid() and (
        viewer.role = 'admin' or -- Global Root Access
        (viewer.role = 'provincial_admin' and viewer.province_id = profiles.province_id) or -- Province Bound
        (viewer.role = 'district_admin' and viewer.district_id = profiles.district_id) or -- District Bound
        (viewer.school_id = profiles.school_id) -- School Tenant Boundary (Learners, parents, teachers, school_admins)
      )
    )
  );

create policy "Users can update their own profiles"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Trigger to automatically assign correct tenants and indices upon registration
create or replace function public.handle_new_user()
returns trigger as $$
declare
  user_role_val public.user_role;
begin
  user_role_val := coalesce(
    (new.raw_user_meta_data->>'role')::public.user_role,
    'learner'::public.user_role
  );

  insert into public.profiles (id, email, full_name, role, avatar_url, province_id, district_id, school_id, student_number, phone_number)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'Anonymous User'),
    user_role_val,
    new.raw_user_meta_data->>'avatar_url',
    (new.raw_user_meta_data->>'province_id')::uuid,
    (new.raw_user_meta_data->>'district_id')::uuid,
    (new.raw_user_meta_data->>'school_id')::uuid,
    new.raw_user_meta_data->>'student_number',
    new.raw_user_meta_data->>'phone_number'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Bind Trigger
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();`
  },
  {
    name: "02_classrooms_schema",
    description: "SaaS Scoped Classrooms and Enrollments Relational Tables",
    sql: `-- Create Classrooms Table
create table public.classrooms (
  id uuid default gen_random_uuid() primary key,
  school_id uuid references public.schools(id) on delete cascade not null, -- School Scope Mandatory
  name text not null,
  grade text not null,
  teacher_id uuid references public.profiles(id) on delete cascade not null,
  invite_code varchar(8) not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Enrollments Table
create table public.enrollments (
  id uuid default gen_random_uuid() primary key,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  classroom_id uuid references public.classrooms(id) on delete cascade not null,
  enrolled_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (learner_id, classroom_id)
);

-- Enable RLS
alter table public.classrooms enable row level security;
alter table public.enrollments enable row level security;

-- STRICT POLICIES: Prevent leaking classrooms outside Tenant School bounds!
create policy "Multi-Tenant Classroom Isolation View Policy"
  on public.classrooms for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles viewer
      where viewer.id = auth.uid() and (
        viewer.role = 'admin' or
        (viewer.role = 'provincial_admin' and exists (select 1 from public.schools s where s.id = classrooms.school_id and s.province_id = viewer.province_id)) or
        (viewer.role = 'district_admin' and exists (select 1 from public.schools s where s.id = classrooms.school_id and s.district_id = viewer.district_id)) or
        (viewer.school_id = classrooms.school_id) -- Isolated School Tenant can see
      )
    )
  );

create policy "Teachers or School Admins can manage their tenant classrooms"
  on public.classrooms for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles viewer
      where viewer.id = auth.uid() and (
        viewer.role = 'admin' or
        (viewer.school_id = classrooms.school_id and (viewer.role = 'teacher' or viewer.role = 'school_admin'))
      )
    )
  );

-- Enrollments Isolation
create policy "Enrollments isolation check"
  on public.enrollments for select
  to authenticated
  using (
    auth.uid() = learner_id or
    exists (
      select 1 from public.classrooms c
      join public.profiles p on p.id = auth.uid()
      where c.id = classroom_id and (
        c.teacher_id = auth.uid() or p.role = 'school_admin' and p.school_id = c.school_id
      )
    )
  );`
  },
  {
    name: "03_parent_relations_schema",
    description: "Parent to Student Linkage Database Relations",
    sql: `-- Create Parent Student Relations Map
create table public.parent_relations (
  id uuid default gen_random_uuid() primary key,
  parent_id uuid references public.profiles(id) on delete cascade not null,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(parent_id, learner_id)
);

-- Enable RLS
alter table public.parent_relations enable row level security;

-- Policies
create policy "Parents can view their relationship maps"
  on public.parent_relations for select
  to authenticated
  using (
    auth.uid() = parent_id or
    auth.uid() = learner_id or
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );`
  },
  {
    name: "04_assignments_submissions_schema",
    description: "Assignments and Learning Slate Drawing Submissions",
    sql: `-- Create Assignments Table
create table public.assignments (
  id uuid default gen_random_uuid() primary key,
  classroom_id uuid references public.classrooms(id) on delete cascade not null,
  title text not null,
  description text not null,
  due_date timestamp with time zone not null,
  max_score integer not null default 100,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Submissions (incorporates base64 Canvas slate data or text answer)
create table public.submissions (
  id uuid default gen_random_uuid() primary key,
  assignment_id uuid references public.assignments(id) on delete cascade not null,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  drawing_base64 text, -- Stores digital learning slate canvases
  status text not null default 'pending', -- 'pending', 'graded'
  score integer,
  feedback text,
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  graded_at timestamp with time zone
);

-- Enable RLS
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;

-- Policies for Assignments
create policy "Enrolled pupils or classroom teacher can view assignments"
  on public.assignments for select
  to authenticated
  using (
    exists (
      select 1 from public.enrollments
      where enrollments.classroom_id = classroom_id and enrollments.learner_id = auth.uid()
    ) or exists (
      select 1 from public.classrooms
      where classrooms.id = classroom_id and classrooms.teacher_id = auth.uid()
    )
  );

create policy "Teachers can manage classroom assignments"
  on public.assignments for all
  to authenticated
  using (
    exists (
      select 1 from public.classrooms
      where classrooms.id = classroom_id and classrooms.teacher_id = auth.uid()
    )
  );

-- Policies for Submissions
create policy "Users can view their own submissions or teachers can view submissions to class"
  on public.submissions for select
  to authenticated
  using (
    auth.uid() = learner_id or
    exists (
      select 1 from public.assignments
      join public.classrooms on classrooms.id = assignments.classroom_id
      where assignments.id = assignment_id and classrooms.teacher_id = auth.uid()
    )
  );

create policy "Learners can insert own submissions"
  on public.submissions for insert
  to authenticated
  with check (auth.uid() = learner_id);

create policy "Teachers can edit grades and feedback"
  on public.submissions for update
  to authenticated
  using (
    exists (
      select 1 from public.assignments
      join public.classrooms on classrooms.id = assignments.classroom_id
      where assignments.id = assignment_id and classrooms.teacher_id = auth.uid()
    )
  );`
  },
  {
    name: "05_study_desk_schema",
    description: "Homework Timers, Assessments (Multiple-Choice, Short-Answer, Essay), Mock Exams & Supabase File Storage logs",
    sql: `-- Define Question Type enum
create type question_type as enum ('multiple_choice', 'short_answer', 'essay');

-- Homework Management with timers and auto-reminders
create table public.homework (
  id uuid default gen_random_uuid() primary key,
  classroom_id uuid references public.classrooms(id) on delete cascade not null,
  title text not null,
  description text not null,
  timer_minutes integer not null default 45,
  due_date timestamp with time zone not null,
  max_score integer not null default 100,
  auto_reminder_enabled boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Individual Homework Status tracking and timers
create table public.student_homework_progress (
  id uuid default gen_random_uuid() primary key,
  homework_id uuid references public.homework(id) on delete cascade not null,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  status text not null default 'not_started', -- 'not_started', 'in_progress', 'completed'
  seconds_spent integer default 0 not null,
  auto_reminder_sent boolean default false not null,
  completed_at timestamp with time zone,
  unique(homework_id, learner_id)
);

-- Assessments & Mock Exams (Shared definition)
create table public.assessments (
  id uuid default gen_random_uuid() primary key,
  classroom_id uuid references public.classrooms(id) on delete cascade not null,
  title text not null,
  instructions text not null,
  is_mock_exam boolean default false not null, -- true represents a timed Mock Exam
  timer_minutes integer not null default 60, -- for timed exams
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Assessment Questions
create table public.assessment_questions (
  id uuid default gen_random_uuid() primary key,
  assessment_id uuid references public.assessments(id) on delete cascade not null,
  type question_type not null default 'multiple_choice',
  question_text text not null,
  options text[], -- Array of choices for multiple choice
  correct_answer text, -- Target string/choice for auto grading
  max_marks integer not null default 5,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Pupil Answers, Scores and Teacher Feedbacks
create table public.assessment_responses (
  id uuid default gen_random_uuid() primary key,
  assessment_id uuid references public.assessments(id) on delete cascade not null,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  answers jsonb not null, -- Map of {question_id: student_answer_text_or_choice}
  status text not null default 'submitted', -- 'submitted', 'graded'
  total_score integer, -- Auto-calculated or Teacher updated
  feedback text,
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  graded_at timestamp with time zone
);

-- Supabase Storage file upload registers
create table public.supabase_storage_logs (
  id uuid default gen_random_uuid() primary key,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  bucket_name text not null default 'slate-homework-assets',
  file_name text not null,
  file_url text not null,
  mime_type text not null,
  file_size_kb integer not null,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Enables
alter table public.homework enable row level security;
alter table public.student_homework_progress enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.supabase_storage_logs enable row level security;

-- Setup basic RLS select & insert policies for school roles
create policy "Everyone authenticated can view academic assignments"
  on public.homework for select to authenticated using (true);

create policy "Teachers can insert/update homework"
  on public.homework for all to authenticated using (
    exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'teacher')
  );

create policy "Learners can manage custom homework progress states"
  on public.student_homework_progress for all to authenticated using (auth.uid() = learner_id);

create policy "Everyone authenticated can read assessments"
  on public.assessments for select to authenticated using (true);

create policy "Everyone authenticated can read assessment questions"
  on public.assessment_questions for select to authenticated using (true);

create policy "Pupils can update and see their own responses"
  on public.assessment_responses for all to authenticated using (auth.uid() = learner_id);

create policy "Pupils can upload storage registers"
  on public.supabase_storage_logs for all to authenticated using (auth.uid() = learner_id);`
  },
  {
    name: "06_parent_portal_schema",
    description: "Parent relations, Learner Focus Telemetry & Guardian Notifications",
    sql: `-- Relations linking Parents to multiple Students
create table public.parent_relations (
  id uuid default gen_random_uuid() primary key,
  parent_id uuid references public.profiles(id) on delete cascade not null,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (parent_id, learner_id)
);

-- Learner daily focus level metrics & screen interruption telemetries
create table public.learner_focus_telemetry (
  id uuid default gen_random_uuid() primary key,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  date date not null default current_date,
  study_minutes integer not null default 0,
  focus_percentage integer not null default 100, -- e.g. 94 means 94% high attention span
  interruption_count integer not null default 0, -- window context distraction triggers 
  active_streak_days integer not null default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (learner_id, date)
);

-- Guardian Alert Inbox items
create table public.parent_notifications (
  id uuid default gen_random_uuid() primary key,
  parent_id uuid references public.profiles(id) on delete cascade not null,
  learner_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  message text not null,
  severity text not null default 'info', -- 'info', 'warning', 'success'
  is_read boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Enables
alter table public.parent_relations enable row level security;
alter table public.learner_focus_telemetry enable row level security;
alter table public.parent_notifications enable row level security;

-- Setup Basic RLS policies
create policy "Parents can view their own child relationships"
  on public.parent_relations for select to authenticated using (auth.uid() = parent_id);

create policy "Parents can read focus telemetry for their linked children"
  on public.learner_focus_telemetry for select to authenticated using (
    exists (
      select 1 from public.parent_relations 
      where parent_relations.learner_id = learner_focus_telemetry.learner_id 
      and parent_relations.parent_id = auth.uid()
    )
  );

create policy "Parents can view and change read state of notification logs"
  on public.parent_notifications for all to authenticated using (auth.uid() = parent_id);`
  }
];
