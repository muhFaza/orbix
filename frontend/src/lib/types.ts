export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT'

export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  role: UserRole
  school: number
  school_name?: string
  avatar: string | null
  is_active?: boolean
  date_joined?: string
}

export interface School {
  id: number
  name: string
  slug: string
  logo: string | null
  settings: Record<string, unknown>
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface Course {
  id: number
  school: number
  teacher: number
  teacher_name: string
  title: string
  description: string
  code: string
  grade_level: string
  academic_year: string
  is_active: boolean
  enrolled_count: number
  created_at: string
  updated_at: string
}

export interface CourseStudent {
  id: number
  course: number
  student: number
  student_name: string
  student_email: string
  enrolled_at: string
  status: 'active' | 'dropped'
}

export interface DashboardStats {
  stats: {
    total_courses: number
    attendance_rate: number
    pending_assignments: number
    active_students: number
  }
}

export interface Enrollment {
  id: number
  course: number
  student: number
  student_name: string
  student_email: string
  enrolled_at: string
  status: 'active' | 'dropped'
}

export interface AttendanceSession {
  id: number
  course: number
  date: string
  created_by: number
}

export interface AttendanceRecord {
  id: number
  session: number
  student: number
  student_name: string
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
}

export interface Assignment {
  id: number
  course: number
  title: string
  description: string
  due_date: string
  max_score: number
  created_by: number
  created_by_name: string
  submission_count: number
  child_submission_status?: ChildSubmissionStatus[] | null
  created_at: string
  updated_at: string
}

export interface Submission {
  id: number
  assignment: number
  student: number
  student_name: string
  file: string
  submitted_at: string
  score: number | null
  feedback: string
  graded_at: string | null
  created_at: string
  updated_at: string
}

export interface Thread {
  id: number
  course: number
  author: number
  author_name: string
  title: string
  body: string
  is_pinned: boolean
  created_at: string
  reply_count?: number
}

export interface Reply {
  id: number
  thread: number
  author: number
  author_name: string
  body: string
  created_at: string
}

export interface AttendanceRecordEntry {
  id: number
  student: number
  student_name: string
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
}

export interface AttendanceSessionFull {
  id: number
  course: number
  date: string
  created_by: number
  created_by_name: string
  records: AttendanceRecordEntry[]
  created_at: string
}

export interface AttendanceSummaryEntry {
  student_id: number
  student_name: string
  total_sessions: number
  present: number
  absent: number
  late: number
  excused: number
  attendance_rate: number
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface ParentChild {
  id: number
  email: string
  first_name: string
  last_name: string
  avatar: string | null
}

export interface ChildSubmissionStatus {
  student_id: number
  student_name: string
  submitted_at: string | null
  score: number | null
  graded_at: string | null
}
