export type Language = 'hi' | 'en';

export type AndroidScreenId =
  | 'home'
  | 'subjects'
  | 'subject_detail'
  | 'registration'
  | 'otp_verify'
  | 'courses'
  | 'course_detail'
  | 'fees'
  | 'live_classes'
  | 'online_tests'
  | 'test_runner'
  | 'materials'
  | 'current_affairs'
  | 'pyq'
  | 'results'
  | 'profile'
  | 'attendance'
  | 'announcements'
  | 'contact';

export interface Chapter {
  id: string;
  titleHi: string;
  titleEn: string;
  summaryHi: string;
  summaryEn: string;
  videoCount: number;
  liveCount: number;
  recordedCount: number;
  pdfNotesCount: number;
  mcqCount: number;
  practiceCount: number;
  completed: boolean;
}

export interface Subject {
  id: string;
  nameHi: string;
  nameEn: string;
  introHi: string;
  introEn: string;
  progress: number;
  iconKey: string;
  accentHex: string;
  chapters: Chapter[];
}

export interface Course {
  id: string;
  nameHi: string;
  nameEn: string;
  shortCode: string;
  overviewHi: string;
  overviewEn: string;
  eligibilityHi: string;
  eligibilityEn: string;
  syllabusHi: string[];
  syllabusEn: string[];
  subjectIds: string[];
  duration: string;
  videoCount: number;
  pdfCount: number;
  practiceTestCount: number;
  pyqCount: number;
  fee: number;
  discountFee: number;
}

export interface LiveClass {
  id: string;
  titleHi: string;
  titleEn: string;
  subjectId: string;
  subjectNameHi: string;
  subjectNameEn: string;
  teacherName: string;
  teacherRole: string;
  teacherAvatar: string;
  scheduleTime: string;
  dateLabel: string;
  status: 'live' | 'upcoming' | 'recorded';
  durationMin: number;
  streamRoomCode: string;
  notifyEnabled: boolean;
}

export interface TestQuestion {
  id: string;
  questionHi: string;
  questionEn: string;
  optionsHi: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
}

export interface TestSeries {
  id: string;
  category: 'daily' | 'weekly' | 'monthly' | 'subject' | 'course' | 'uttarakhand_gk' | 'pyq';
  titleHi: string;
  titleEn: string;
  durationSec: number;
  totalMarks: number;
  subjectId?: string;
  courseId?: string;
  questions: TestQuestion[];
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitleHi: string;
  testTitleEn: string;
  studentId: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  submittedAt: string;
  answers: Record<string, number>;
}

export interface StudyMaterial {
  id: string;
  type: 'pdf_note' | 'study_material' | 'current_affair' | 'pyq';
  titleHi: string;
  titleEn: string;
  subjectId: string;
  courseId?: string;
  isPaid: boolean;
  pages: number;
  sizeLabel: string;
  summaryHi: string;
  summaryEn: string;
  contentHi: string;
  contentEn: string;
  publishedDate: string;
}

export interface StudentPublicProfile {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  mobileVerified: boolean;
  emailVerified: boolean;
  targetExam: string;
  enrolledCourseIds: string[];
  bookmarkedMaterialIds: string[];
  attendancePercent: number;
  attendanceLog: { date: string; status: 'present' | 'absent'; topic: string }[];
  avatarUrl: string;
  createdAt: string;
  isPreviewSample?: boolean;
}

export interface PaymentTransaction {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseNameHi: string;
  courseNameEn: string;
  totalFee: number;
  paidAmount: number;
  pendingAmount: number;
  method: 'UPI' | 'NetBanking' | 'Debit Card';
  upiRef?: string;
  status: 'verified' | 'pending' | 'failed';
  paymentDate: string;
  verifiedByServer: boolean;
}

export interface Announcement {
  id: string;
  titleHi: string;
  titleEn: string;
  bodyHi: string;
  bodyEn: string;
  category: 'live_class' | 'notes' | 'test' | 'exam_update' | 'payment' | 'general';
  date: string;
}

export interface ContactTicket {
  id: string;
  name: string;
  mobile: string;
  message: string;
  createdAt: string;
  status: 'open' | 'resolved';
}

export interface TeacherProfile {
  id: string;
  name: string;
  specialtyHi: string;
  specialtyEn: string;
  experience: string;
  avatarUrl: string;
}

export interface AppCatalogResponse {
  subjects: Subject[];
  courses: Course[];
  liveClasses: LiveClass[];
  tests: TestSeries[];
  materials: StudyMaterial[];
  announcements: Announcement[];
  teachers: TeacherProfile[];
}
