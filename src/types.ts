/**
 * SLATE Type Definitions
 * Inspired by South African traditional slate learnings & modern full-stack platforms
 */

export type UserRole = "learner" | "teacher" | "parent" | "admin" | "provincial_admin" | "district_admin" | "school_admin";

export interface SA_Province {
  id: string;
  name: string;
  code: string; // e.g. "GP", "WC", "KZN"
  capital: string;
}

export interface SA_District {
  id: string;
  province_id: string;
  name: string;
  district_code: string;
}

export interface SA_School {
  id: string;
  district_id: string;
  province_id: string;
  emis_number: string; // South African EMIS system code
  name: string;
  level: "Primary" | "Secondary" | "Combined";
  quintile: number; // South African fee and resource quintile category (1 to 5)
  enrolled_learners_count?: number;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  school_id?: string; // Links to SA_School for isolation
  district_id?: string; // Links to SA_District for isolation
  province_id?: string; // Links to SA_Province for provincial oversight
  student_number?: string; // For learners
  subject_specialties?: string[]; // For teachers
  phone_number?: string; // For parents/admins/advisors
  created_at: string;
}

export interface Classroom {
  id: string;
  name: string;
  grade: string;
  teacher_id: string;
  teacher_name?: string;
  student_count?: number;
  invite_code: string;
  created_at: string;
  school_id?: string; // Multitenant isolation reference
}

export interface Enrollment {
  id: string;
  learner_id: string;
  classroom_id: string;
  enrolled_at: string;
}

export interface ParentRelation {
  id: string;
  parent_id: string;
  learner_id: string;
  learner_name?: string;
  created_at: string;
}

export interface Assignment {
  id: string;
  classroom_id: string;
  classroom_name?: string;
  title: string;
  description: string;
  due_date: string;
  max_score: number;
  created_at: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  assignment_title?: string;
  learner_id: string;
  learner_name?: string;
  content: string; // text or canvas drawing data
  drawing_base64?: string; // Slate sketch submission
  status: "pending" | "graded";
  score?: number;
  feedback?: string;
  submitted_at: string;
  graded_at?: string;
}

export interface AISession {
  id: string;
  learner_id: string;
  subject: string;
  messages: AIMessage[];
  updated_at: string;
}

export interface AIMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface SQLiteSchema {
  name: string;
  sql: string;
  description: string;
}

export interface SupabaseConfigKeys {
  url: string;
  anonKey: string;
}

export interface Homework {
  id: string;
  classroom_id: string;
  title: string;
  description: string;
  timer_minutes: number;
  due_date: string;
  max_score: number;
  auto_reminder_enabled: boolean;
  created_at: string;
  open_time?: string; // e.g. "18:00"
  close_time?: string; // e.g. "22:00"
  browser_tab_lock?: boolean; // tab switching alert enabled
  browser_camera_lock?: boolean; // require camera feed active
}

export interface StudentHomeworkProgress {
  id: string;
  homework_id: string;
  learner_id: string;
  status: "not_started" | "in_progress" | "completed";
  seconds_spent: number;
  auto_reminder_sent: boolean;
  completed_at?: string;
  tab_warnings?: number;
  proctoring_alerts?: string[];
}

export interface Assessment {
  id: string;
  classroom_id: string;
  title: string;
  instructions: string;
  is_mock_exam: boolean;
  timer_minutes: number;
  created_at: string;
  open_time?: string; // e.g. "18:00"
  close_time?: string; // e.g. "22:00"
  browser_tab_lock?: boolean; // tab switching alert enabled
  browser_camera_lock?: boolean; // require camera feed active
}

export interface AssessmentQuestion {
  id: string;
  assessment_id: string;
  type: "multiple_choice" | "short_answer" | "essay";
  question_text: string;
  options?: string[]; // Multiple choice options
  correct_answer?: string; // Text matches
  max_marks: number;
}

export interface AssessmentResponse {
  id: string;
  assessment_id: string;
  learner_id: string;
  learner_name?: string;
  answers: Record<string, string>; // { question_id: option_or_text }
  status: "submitted" | "graded";
  total_score?: number;
  feedback?: string;
  submitted_at: string;
  graded_at?: string;
}

export interface SupabaseStorageLog {
  id: string;
  learner_id: string;
  bucket_name: string;
  file_name: string;
  file_url: string;
  mime_type: string;
  file_size_kb: number;
  uploaded_at: string;
}

export interface LearnerFocusTelemetry {
  id: string;
  learner_id: string;
  date: string;
  study_minutes: number;
  focus_percentage: number;
  interruption_count: number;
  active_streak_days: number;
  created_at: string;
}

export interface ParentNotification {
  id: string;
  parent_id: string;
  learner_id: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "success";
  is_read: boolean;
  created_at: string;
}

export interface PassportBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  awarded_at: string;
  category: "academic" | "focus" | "attendance" | "leadership";
}

export interface AcademicYearProgress {
  id: string;
  grade_level: string;
  academic_year: number;
  overall_score: number;
  attendance_rate: number;
  achievements_count: number;
  status: "completed" | "active" | "planned";
  comments?: string;
}

export interface SubjectPerformance {
  id: string;
  subject_name: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  teacher_remarks: string;
  term_grades: Record<string, number>;
}

export interface LearningPassport {
  id: string;
  learner_id: string;
  learner_name: string;
  expected_graduation_year: number;
  personal_statement: string;
  learning_style: string;
  overall_gpa: string;
  attendance_percentage: number;
  homework_completion_rate: number;
  achievements: PassportBadge[];
  timeline: AcademicYearProgress[];
  subject_matrix: SubjectPerformance[];
  skills: {
    critical_thinking: number;
    analytical_skills: number;
    homework_diligence: number;
    attendance_rate: number;
    focus_retention: number;
    self_directed_study: number;
  };
  focus_patterns: {
    average_session_length: number;
    total_study_hours: number;
    alert_vulnerabilities: string[];
    grade_to_focus_correlation: string;
  };
  learning_growth: {
    semesters: string[];
    average_grades: number[];
  };
  parent_signature_canvas?: string;
  parent_signed_at?: string;
  parent_signed_by?: string;
  parent_comments?: string;
  teacher_remarks?: string;
  teacher_signed_by?: string;
  teacher_signed_at?: string;
  modified_at: string;
}

export interface QuestionTelemetry {
  question_id: string;
  question_text?: string;
  time_spent_seconds: number;
  retry_count: number;
  mistake_pattern?: string; // e.g. "Order of Operations (BODMAS)", "Algebraic Sign Signage"
  is_correct: boolean;
  score_earned: number;
}

export interface HomeworkBehavior {
  homework_id: string;
  homework_title: string;
  seconds_spent: number;
  tab_switching_warnings: number;
  completed_on_time: boolean;
  attempt_count: number;
  status: "not_started" | "in_progress" | "completed";
}

export interface LearnerIntelligenceTelemetry {
  id: string;
  learner_id: string;
  learner_name: string;
  subject: string;
  last_updated: string;
  questions_performance: Record<string, QuestionTelemetry>;
  homework_behaviors: Record<string, HomeworkBehavior>;
  overall_retries: number;
  overall_mistake_patterns: string[];
}

export interface IntelligenceInsights {
  learner_id: string;
  learner_name: string;
  subject: string;
  generated_at: string;
  strengths: string[];
  weaknesses: string[];
  learning_recommendations: string[];
  revision_recommendations: string[];
  study_plans: string[];
  learner_insights: string;
  teacher_insights: string;
  parent_insights: string;
  source: "gemini" | "openai" | "simulation";
}

export type SlateDeviceMode = "standard" | "homework" | "study" | "research" | "communication";

export interface SlateDevice {
  id: string;
  learner_id: string | null;
  learner_name?: string;
  parent_id: string | null;
  school_id: string | null;
  serial_number: string;
  battery_level: number;
  os_version: string;
  status: "online" | "offline";
  lock_state: "unlocked" | "locked";
  active_mode: SlateDeviceMode;
  allowed_urls: string[]; // Active filter list for tablet browser controls
  restricted_apps: string[]; // For web/tablet toggle controls
  last_ping: string;
  last_command_received?: string;
}

export interface SlateDeviceHistory {
  id: string;
  device_id: string;
  triggered_by: string; // "parent" | "teacher" | "system"
  triggered_by_name: string;
  action_type: "lock" | "unlock" | "change_mode" | "restrict_url";
  previous_state: string;
  new_state: string;
  timestamp: string;
}



