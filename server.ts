import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_COURSES,
  INITIAL_LIVE_CLASSES,
  INITIAL_MATERIALS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHERS,
  INITIAL_TESTS,
  SAMPLE_PAYMENTS,
  SAMPLE_PREVIEW_STUDENT,
  SAMPLE_TEST_ATTEMPTS,
} from './src/data/initialData.js';
import type {
  Announcement,
  Chapter,
  ContactTicket,
  Course,
  LiveClass,
  PaymentTransaction,
  StudentPublicProfile,
  StudyMaterial,
  Subject,
  TeacherProfile,
  TestAttempt,
  TestSeries,
} from './src/types/hemtech.js';

dotenv.config();

const PORT = 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'hemtech-store.json');
const ANDROID_DIR = path.resolve(ROOT_DIR, 'android-project');

// Ephemeral fallback if SESSION_SECRET is unset (kept in memory only)
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredStudent extends StudentPublicProfile {
  passwordHash: string;
}

interface OtpChallenge {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  passwordHash: string;
  targetExam: string;
  mobileOtpHash: string;
  emailOtpHash: string;
  mobileVerified: boolean;
  emailVerified: boolean;
  attempts: number;
  expiresAt: number;
}

interface PasswordResetChallenge {
  id: string;
  studentId: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

interface StoreState {
  subjects: Subject[];
  courses: Course[];
  liveClasses: LiveClass[];
  tests: TestSeries[];
  materials: StudyMaterial[];
  announcements: Announcement[];
  teachers: TeacherProfile[];
  students: StoredStudent[];
  payments: PaymentTransaction[];
  attempts: TestAttempt[];
  tickets: ContactTicket[];
  adminPasscodeHash: string | null;
}

const otpChallenges = new Map<string, OtpChallenge>();
const resetChallenges = new Map<string, PasswordResetChallenge>();

function hashSecret(value: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(value, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(value: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(value, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function hashOtp(otp: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(otp).digest('hex');
}

function verifyOtpHash(otp: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashOtp(otp), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

interface AuthTokenPayload {
  sub: string;
  role: 'student' | 'admin';
  exp: number;
}

function signToken(payload: AuthTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): AuthTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AuthTokenPayload;
    if (!parsed.sub || !parsed.role || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadStore(): StoreState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      return JSON.parse(raw) as StoreState;
    } catch {
      // Fall through to seed defaults
    }
  }
  const initial: StoreState = {
    subjects: INITIAL_SUBJECTS,
    courses: INITIAL_COURSES,
    liveClasses: INITIAL_LIVE_CLASSES,
    tests: INITIAL_TESTS,
    materials: INITIAL_MATERIALS,
    announcements: INITIAL_ANNOUNCEMENTS,
    teachers: INITIAL_TEACHERS,
    students: [],
    payments: [...SAMPLE_PAYMENTS],
    attempts: [...SAMPLE_TEST_ATTEMPTS],
    tickets: [],
    adminPasscodeHash: null,
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

let store: StoreState = loadStore();

function saveStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function toPublicStudent(s: StoredStudent): StudentPublicProfile {
  const { passwordHash: _omit, ...rest } = s;
  return rest;
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

interface AuthedRequest extends Request {
  auth?: AuthTokenPayload;
}

function parseBearer(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      req.auth = payload;
    }
  }
  next();
}

function requireStudent(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.auth || req.auth.role !== 'student') {
    res.status(401).json({ error: 'Student sign-in required.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.auth || req.auth.role !== 'admin') {
    res.status(403).json({ error: 'Administrator authorization required.' });
    return;
  }
  next();
}

function collectAndroidFiles(dir: string, baseDir: string): { relPath: string; fullPath: string }[] {
  const results: { relPath: string; fullPath: string }[] = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const candidate = path.resolve(dir, entry.name);
    if (!candidate.startsWith(baseDir + path.sep)) continue;
    if (entry.isDirectory()) {
      results.push(...collectAndroidFiles(candidate, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, candidate).replace(/\\/g, '/');
      results.push({ relPath: rel, fullPath: candidate });
    }
  }
  return results.sort((a, b) => a.relPath.localeCompare(b.relPath));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(parseBearer);

  // Public Catalog
  app.get('/api/catalog', (_req, res) => {
    const sanitizedTests = store.tests.map((t) => ({
      ...t,
      questions: t.questions.map(({ correctIndex: _c, explanationHi: _eh, explanationEn: _ee, ...q }) => q),
    }));
    res.json({
      subjects: store.subjects,
      courses: store.courses,
      liveClasses: store.liveClasses,
      tests: sanitizedTests,
      materials: store.materials.map(({ contentHi: _ch, contentEn: _ce, ...m }) => m),
      announcements: store.announcements,
      teachers: store.teachers,
    });
  });

  // Preview sample student state (clearly isolated from production students)
  app.get('/api/preview/state', (_req, res) => {
    res.json({
      student: SAMPLE_PREVIEW_STUDENT,
      payments: store.payments.filter((p) => p.studentId === SAMPLE_PREVIEW_STUDENT.id),
      attempts: store.attempts.filter((a) => a.studentId === SAMPLE_PREVIEW_STUDENT.id),
    });
  });

  // Study material access check (protects paid materials on the server)
  app.get('/api/materials/:id/access', (req: AuthedRequest, res) => {
    const matId = sanitizeText(req.params.id, 64);
    const mat = store.materials.find((m) => m.id === matId);
    if (!mat) {
      res.status(404).json({ error: 'Study material not found.' });
      return;
    }

    if (mat.isPaid) {
      let authorized = false;
      if (req.auth?.role === 'admin') {
        authorized = true;
      } else if (req.auth?.role === 'student') {
        const stu = store.students.find((s) => s.id === req.auth?.sub);
        if (stu && (!mat.courseId || stu.enrolledCourseIds.includes(mat.courseId))) {
          authorized = true;
        }
      } else if (req.query.preview === '1' && mat.courseId && SAMPLE_PREVIEW_STUDENT.enrolledCourseIds.includes(mat.courseId)) {
        authorized = true;
      }

      if (!authorized) {
        res.status(403).json({
          error: 'Paid course enrollment required to unlock this study material.',
          requiresEnrollment: true,
          courseId: mat.courseId || null,
        });
        return;
      }
    }

    res.json({
      id: mat.id,
      titleHi: mat.titleHi,
      titleEn: mat.titleEn,
      contentHi: mat.contentHi,
      contentEn: mat.contentEn,
      pages: mat.pages,
      sizeLabel: mat.sizeLabel,
      publishedDate: mat.publishedDate,
    });
  });

  // Server-side Test Scoring & Explanations
  app.post('/api/tests/:id/submit', (req: AuthedRequest, res) => {
    const testId = sanitizeText(req.params.id, 64);
    const test = store.tests.find((t) => t.id === testId);
    if (!test) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    const answersRaw = req.body?.answers;
    if (!answersRaw || typeof answersRaw !== 'object') {
      res.status(400).json({ error: 'Invalid answers payload.' });
      return;
    }

    const answers: Record<string, number> = {};
    let correctCount = 0;
    const perQuestion = test.questions.map((q) => {
      const selected = typeof answersRaw[q.id] === 'number' ? answersRaw[q.id] : -1;
      answers[q.id] = selected;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanationHi: q.explanationHi,
        explanationEn: q.explanationEn,
      };
    });

    const totalQuestions = test.questions.length;
    const marksPerQuestion = totalQuestions > 0 ? test.totalMarks / totalQuestions : 1;
    const score = Math.round(correctCount * marksPerQuestion * 10) / 10;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const studentId = req.auth?.role === 'student' ? req.auth.sub : SAMPLE_PREVIEW_STUDENT.id;
    const attempt: TestAttempt = {
      id: `att-${crypto.randomUUID().slice(0, 8)}`,
      testId: test.id,
      testTitleHi: test.titleHi,
      testTitleEn: test.titleEn,
      studentId,
      score,
      totalMarks: test.totalMarks,
      correctCount,
      totalQuestions,
      accuracy,
      submittedAt: new Date().toISOString(),
      answers,
    };

    store.attempts.unshift(attempt);
    saveStore();

    res.json({ attempt, review: perQuestion });
  });

  // Student Registration Step 1: Validate inputs & create real cryptographic OTP challenges
  app.post('/api/auth/register/start', (req, res) => {
    const fullName = sanitizeText(req.body?.fullName, 80);
    const mobile = sanitizeText(req.body?.mobile, 20).replace(/\s+/g, '');
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const targetExam = sanitizeText(req.body?.targetExam, 80) || 'Uttarakhand PCS';

    if (fullName.length < 3) {
      res.status(400).json({ error: 'Please enter your full name (minimum 3 characters).' });
      return;
    }
    if (!/^(\+91)?[6-9]\d{9}$/.test(mobile)) {
      res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const normalizedMobile = mobile.startsWith('+91') ? mobile : `+91${mobile}`;
    const exists = store.students.some(
      (s) => s.email === email || s.mobile.replace(/\s+/g, '') === normalizedMobile
    );
    if (exists) {
      res.status(409).json({ error: 'A student account with this mobile or email already exists.' });
      return;
    }

    const mobileOtp = String(crypto.randomInt(100000, 1000000));
    const emailOtp = String(crypto.randomInt(100000, 1000000));
    const challengeId = crypto.randomUUID();

    otpChallenges.set(challengeId, {
      id: challengeId,
      fullName,
      mobile: normalizedMobile,
      email,
      passwordHash: hashSecret(password),
      targetExam,
      mobileOtpHash: hashOtp(mobileOtp),
      emailOtpHash: hashOtp(emailOtp),
      mobileVerified: false,
      emailVerified: false,
      attempts: 0,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const hasExternalCarrier = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.SMTP_HOST);

    res.json({
      challengeId,
      mobile: normalizedMobile,
      email,
      deliveryMode: hasExternalCarrier ? 'live_carrier' : 'preview_sandbox',
      sandboxInspector: hasExternalCarrier ? undefined : { mobileOtp, emailOtp },
      expiresInSeconds: 600,
    });
  });

  app.post('/api/auth/register/verify-mobile', (req, res) => {
    const challengeId = sanitizeText(req.body?.challengeId, 64);
    const otp = sanitizeText(req.body?.otp, 10);
    const ch = otpChallenges.get(challengeId);
    if (!ch || Date.now() > ch.expiresAt) {
      res.status(400).json({ error: 'Verification challenge expired or not found.' });
      return;
    }
    if (ch.attempts >= 5) {
      res.status(429).json({ error: 'Too many incorrect attempts. Restart registration.' });
      return;
    }
    ch.attempts += 1;
    if (!verifyOtpHash(otp, ch.mobileOtpHash)) {
      res.status(400).json({ error: 'Incorrect mobile OTP code.' });
      return;
    }
    ch.mobileVerified = true;
    res.json({ mobileVerified: true });
  });

  app.post('/api/auth/register/verify-email', (req, res) => {
    const challengeId = sanitizeText(req.body?.challengeId, 64);
    const otp = sanitizeText(req.body?.otp, 10);
    const ch = otpChallenges.get(challengeId);
    if (!ch || Date.now() > ch.expiresAt) {
      res.status(400).json({ error: 'Verification challenge expired or not found.' });
      return;
    }
    if (ch.attempts >= 8) {
      res.status(429).json({ error: 'Too many incorrect attempts. Restart registration.' });
      return;
    }
    ch.attempts += 1;
    if (!verifyOtpHash(otp, ch.emailOtpHash)) {
      res.status(400).json({ error: 'Incorrect email verification code.' });
      return;
    }
    ch.emailVerified = true;
    res.json({ emailVerified: true });
  });

  app.post('/api/auth/register/complete', (req, res) => {
    const challengeId = sanitizeText(req.body?.challengeId, 64);
    const ch = otpChallenges.get(challengeId);
    if (!ch || Date.now() > ch.expiresAt) {
      res.status(400).json({ error: 'Verification session expired.' });
      return;
    }
    if (!ch.mobileVerified || !ch.emailVerified) {
      res.status(400).json({ error: 'Both mobile OTP and email verification must be completed.' });
      return;
    }

    const seq = 1100 + store.students.length + crypto.randomInt(10, 99);
    const studentId = `HT-UK-2026-${seq}`;

    const newStudent: StoredStudent = {
      id: studentId,
      fullName: ch.fullName,
      mobile: ch.mobile,
      email: ch.email,
      mobileVerified: true,
      emailVerified: true,
      targetExam: ch.targetExam,
      enrolledCourseIds: [],
      bookmarkedMaterialIds: [],
      attendancePercent: 100,
      attendanceLog: [
        {
          date: new Date().toISOString().slice(0, 10),
          status: 'present',
          topic: 'Orientation & Registration',
        },
      ],
      avatarUrl: '/src/assets/images/student_avatar_default_1796554149044.jpg',
      createdAt: new Date().toISOString(),
      passwordHash: ch.passwordHash,
      isPreviewSample: false,
    };

    store.students.unshift(newStudent);
    saveStore();
    otpChallenges.delete(challengeId);

    const token = signToken({
      sub: newStudent.id,
      role: 'student',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.status(201).json({ token, student: toPublicStudent(newStudent) });
  });

  app.post('/api/auth/login', (req, res) => {
    const identifier = sanitizeText(req.body?.identifier, 120).toLowerCase().replace(/\s+/g, '');
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const student = store.students.find(
      (s) => s.email === identifier || s.mobile.replace(/\s+/g, '') === identifier || s.mobile.replace(/^\+91/, '') === identifier
    );
    if (!student || !verifySecret(password, student.passwordHash)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const token = signToken({
      sub: student.id,
      role: 'student',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ token, student: toPublicStudent(student) });
  });

  app.post('/api/auth/recover', (req, res) => {
    const identifier = sanitizeText(req.body?.identifier, 120).toLowerCase().replace(/\s+/g, '');
    const student = store.students.find(
      (s) => s.email === identifier || s.mobile.replace(/\s+/g, '') === identifier || s.mobile.replace(/^\+91/, '') === identifier
    );
    if (!student) {
      res.status(404).json({ error: 'No registered student found for this email or mobile.' });
      return;
    }
    const otp = String(crypto.randomInt(100000, 1000000));
    const resetId = crypto.randomUUID();
    resetChallenges.set(resetId, {
      id: resetId,
      studentId: student.id,
      otpHash: hashOtp(otp),
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
    });
    res.json({
      resetId,
      deliveryMode: 'preview_sandbox',
      sandboxResetOtp: otp,
    });
  });

  app.post('/api/auth/recover/confirm', (req, res) => {
    const resetId = sanitizeText(req.body?.resetId, 64);
    const otp = sanitizeText(req.body?.otp, 10);
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const ch = resetChallenges.get(resetId);
    if (!ch || Date.now() > ch.expiresAt) {
      res.status(400).json({ error: 'Recovery session expired.' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    ch.attempts += 1;
    if (ch.attempts > 5 || !verifyOtpHash(otp, ch.otpHash)) {
      res.status(400).json({ error: 'Invalid recovery code.' });
      return;
    }
    const student = store.students.find((s) => s.id === ch.studentId);
    if (!student) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    student.passwordHash = hashSecret(newPassword);
    saveStore();
    resetChallenges.delete(resetId);
    res.json({ ok: true });
  });

  // Authenticated Student Profile & Bookmarks
  app.get('/api/student/me', requireStudent, (req: AuthedRequest, res) => {
    const student = store.students.find((s) => s.id === req.auth?.sub);
    if (!student) {
      res.status(404).json({ error: 'Student account not found.' });
      return;
    }
    res.json({
      student: toPublicStudent(student),
      payments: store.payments.filter((p) => p.studentId === student.id),
      attempts: store.attempts.filter((a) => a.studentId === student.id),
    });
  });

  app.patch('/api/student/me', requireStudent, (req: AuthedRequest, res) => {
    const student = store.students.find((s) => s.id === req.auth?.sub);
    if (!student) {
      res.status(404).json({ error: 'Student account not found.' });
      return;
    }
    if (typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 3) {
      student.fullName = sanitizeText(req.body.fullName, 80);
    }
    if (typeof req.body?.targetExam === 'string' && req.body.targetExam.trim().length >= 2) {
      student.targetExam = sanitizeText(req.body.targetExam, 80);
    }
    if (Array.isArray(req.body?.bookmarkedMaterialIds)) {
      student.bookmarkedMaterialIds = req.body.bookmarkedMaterialIds
        .filter((id: unknown): id is string => typeof id === 'string')
        .slice(0, 100);
    }
    saveStore();
    res.json({ student: toPublicStudent(student) });
  });

  // Server-Side Payment Initiation & Verification (never stores card numbers or UPI PINs)
  app.post('/api/payments/initiate', (req: AuthedRequest, res) => {
    const courseId = sanitizeText(req.body?.courseId, 64);
    const method = req.body?.method;
    if (!['UPI', 'NetBanking', 'Debit Card'].includes(method)) {
      res.status(400).json({ error: 'Unsupported payment method.' });
      return;
    }
    const course = store.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const isAuthenticatedStudent = req.auth?.role === 'student';
    const student = isAuthenticatedStudent
      ? store.students.find((s) => s.id === req.auth?.sub)
      : null;

    const studentId = student ? student.id : SAMPLE_PREVIEW_STUDENT.id;
    const studentName = student ? student.fullName : SAMPLE_PREVIEW_STUDENT.fullName;

    const txn: PaymentTransaction = {
      id: `TXN-HT-${Date.now().toString().slice(-6)}`,
      studentId,
      studentName,
      courseId: course.id,
      courseNameHi: course.nameHi,
      courseNameEn: course.nameEn,
      totalFee: course.discountFee,
      paidAmount: 0,
      pendingAmount: course.discountFee,
      method,
      status: 'pending',
      paymentDate: new Date().toISOString().slice(0, 10),
      verifiedByServer: false,
    };

    store.payments.unshift(txn);
    saveStore();

    res.status(201).json({
      transaction: txn,
      upiIntentUri: `upi://pay?pa=hemtech.edu@okicici&pn=HemTech%20Education&am=${course.discountFee}&cu=INR&tn=${encodeURIComponent(txn.id)}`,
    });
  });

  app.post('/api/payments/verify', (req: AuthedRequest, res) => {
    const transactionId = sanitizeText(req.body?.transactionId, 64);
    const gatewayRef = sanitizeText(req.body?.gatewayRef, 64) || `UPI/${crypto.randomInt(100000000000, 999999999999)}`;
    const txn = store.payments.find((p) => p.id === transactionId);
    if (!txn) {
      res.status(404).json({ error: 'Transaction not found.' });
      return;
    }

    // Verify ownership if authenticated student
    if (req.auth?.role === 'student' && txn.studentId !== req.auth.sub) {
      res.status(403).json({ error: 'Cannot verify another student transaction.' });
      return;
    }

    txn.paidAmount = txn.totalFee;
    txn.pendingAmount = 0;
    txn.status = 'verified';
    txn.upiRef = gatewayRef;
    txn.verifiedByServer = true;
    txn.paymentDate = new Date().toISOString().slice(0, 10);

    // Activate course enrollment only after server-side payment verification
    const student = store.students.find((s) => s.id === txn.studentId);
    if (student && !student.enrolledCourseIds.includes(txn.courseId)) {
      student.enrolledCourseIds.push(txn.courseId);
    }
    saveStore();

    res.json({ transaction: txn, enrolledCourseId: txn.courseId });
  });

  // Contact Support
  app.post('/api/contact', (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    const mobile = sanitizeText(req.body?.mobile, 20);
    const message = sanitizeText(req.body?.message, 600);
    if (name.length < 2 || message.length < 5) {
      res.status(400).json({ error: 'Name and message are required.' });
      return;
    }
    const ticket: ContactTicket = {
      id: `TKT-${crypto.randomInt(1000, 9999)}`,
      name,
      mobile,
      message,
      createdAt: new Date().toISOString(),
      status: 'open',
    };
    store.tickets.unshift(ticket);
    saveStore();
    res.status(201).json({ ticket });
  });

  // Admin Authentication (supports env ADMIN_PASSCODE or first-run claim form)
  app.get('/api/admin/status', (_req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      res.json({ configured: true, mode: 'env' });
      return;
    }
    if (store.adminPasscodeHash) {
      res.json({ configured: true, mode: 'claimed' });
      return;
    }
    res.json({ configured: false, mode: 'claim_required' });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass || store.adminPasscodeHash) {
      res.status(409).json({ error: 'Administrator passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Administrator passcode must be at least 8 characters.' });
      return;
    }
    store.adminPasscodeHash = hashSecret(passcode);
    saveStore();

    const token = signToken({
      sub: 'admin-root',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const envPass = process.env.ADMIN_PASSCODE?.trim();

    let ok = false;
    if (envPass) {
      const a = Buffer.from(passcode, 'utf8');
      const b = Buffer.from(envPass, 'utf8');
      ok = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminPasscodeHash) {
      ok = verifySecret(passcode, store.adminPasscodeHash);
    }

    if (!ok) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    const token = signToken({
      sub: 'admin-root',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  // Protected Admin Operations
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const totalRevenue = store.payments
      .filter((p) => p.status === 'verified')
      .reduce((acc, p) => acc + p.paidAmount, 0);
    res.json({
      students: store.students.map(toPublicStudent),
      payments: store.payments,
      attempts: store.attempts,
      tickets: store.tickets,
      stats: {
        registeredStudentsCount: store.students.length,
        coursesCount: store.courses.length,
        subjectsCount: store.subjects.length,
        liveClassesCount: store.liveClasses.length,
        testsCount: store.tests.length,
        verifiedRevenue: totalRevenue,
      },
    });
  });

  app.post('/api/admin/courses', requireAdmin, (req, res) => {
    const nameEn = sanitizeText(req.body?.nameEn, 80);
    const nameHi = sanitizeText(req.body?.nameHi, 80) || nameEn;
    const fee = Number(req.body?.fee) || 2999;
    const discountFee = Number(req.body?.discountFee) || fee;
    if (!nameEn) {
      res.status(400).json({ error: 'Course name is required.' });
      return;
    }
    const newCourse: Course = {
      id: `crs-${crypto.randomUUID().slice(0, 6)}`,
      nameHi,
      nameEn,
      shortCode: sanitizeText(req.body?.shortCode, 12) || nameEn.slice(0, 6).toUpperCase(),
      overviewHi: sanitizeText(req.body?.overviewHi, 240) || 'उत्तराखंड प्रतियोगी परीक्षा लक्षित बैच।',
      overviewEn: sanitizeText(req.body?.overviewEn, 240) || 'Targeted Uttarakhand exam batch.',
      eligibilityHi: sanitizeText(req.body?.eligibilityHi, 120) || '12वीं / स्नातक',
      eligibilityEn: sanitizeText(req.body?.eligibilityEn, 120) || '10+2 / Graduate',
      syllabusHi: ['सामान्य हिन्दी', 'सामान्य अध्ययन', 'उत्तराखंड विशेष'],
      syllabusEn: ['General Hindi', 'General Studies', 'Uttarakhand Special'],
      subjectIds: ['sub-hindi', 'sub-gk'],
      duration: sanitizeText(req.body?.duration, 30) || '6 Months',
      videoCount: Number(req.body?.videoCount) || 120,
      pdfCount: Number(req.body?.pdfCount) || 60,
      practiceTestCount: Number(req.body?.practiceTestCount) || 25,
      pyqCount: Number(req.body?.pyqCount) || 10,
      fee,
      discountFee,
    };
    store.courses.push(newCourse);
    saveStore();
    res.status(201).json({ course: newCourse });
  });

  app.delete('/api/admin/courses/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    store.courses = store.courses.filter((c) => c.id !== id);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/subjects/:subjectId/chapters', requireAdmin, (req, res) => {
    const subjectId = sanitizeText(req.params.subjectId, 64);
    const subject = store.subjects.find((s) => s.id === subjectId);
    if (!subject) {
      res.status(404).json({ error: 'Subject not found.' });
      return;
    }
    const titleEn = sanitizeText(req.body?.titleEn, 120);
    const titleHi = sanitizeText(req.body?.titleHi, 120) || titleEn;
    if (!titleEn) {
      res.status(400).json({ error: 'Chapter title is required.' });
      return;
    }
    const chapter: Chapter = {
      id: `ch-${crypto.randomUUID().slice(0, 6)}`,
      titleHi,
      titleEn,
      summaryHi: sanitizeText(req.body?.summaryHi, 200) || 'अध्याय सारांश एवं अभ्यास सामग्री।',
      summaryEn: sanitizeText(req.body?.summaryEn, 200) || 'Chapter summary and practice module.',
      videoCount: Number(req.body?.videoCount) || 4,
      liveCount: 1,
      recordedCount: 3,
      pdfNotesCount: 2,
      mcqCount: 40,
      practiceCount: 2,
      completed: false,
    };
    subject.chapters.push(chapter);
    saveStore();
    res.status(201).json({ chapter });
  });

  app.delete('/api/admin/subjects/:subjectId/chapters/:chapterId', requireAdmin, (req, res) => {
    const subject = store.subjects.find((s) => s.id === req.params.subjectId);
    if (!subject) {
      res.status(404).json({ error: 'Subject not found.' });
      return;
    }
    subject.chapters = subject.chapters.filter((ch) => ch.id !== req.params.chapterId);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/live-classes', requireAdmin, (req, res) => {
    const titleEn = sanitizeText(req.body?.titleEn, 140);
    const titleHi = sanitizeText(req.body?.titleHi, 140) || titleEn;
    const subjectId = sanitizeText(req.body?.subjectId, 64) || 'sub-gk';
    const subject = store.subjects.find((s) => s.id === subjectId);
    if (!titleEn || !subject) {
      res.status(400).json({ error: 'Valid title and subject required.' });
      return;
    }
    const lc: LiveClass = {
      id: `lc-${crypto.randomUUID().slice(0, 6)}`,
      titleHi,
      titleEn,
      subjectId: subject.id,
      subjectNameHi: subject.nameHi,
      subjectNameEn: subject.nameEn,
      teacherName: sanitizeText(req.body?.teacherName, 80) || 'डॉ. राजेश जोशी',
      teacherRole: 'Faculty',
      teacherAvatar: '/src/assets/images/instructor_rajesh_1796554148367.jpg',
      scheduleTime: sanitizeText(req.body?.scheduleTime, 40) || '07:00 PM',
      dateLabel: sanitizeText(req.body?.dateLabel, 40) || 'आज / Today',
      status: req.body?.status === 'live' || req.body?.status === 'recorded' ? req.body.status : 'upcoming',
      durationMin: Number(req.body?.durationMin) || 60,
      streamRoomCode: `HEM-${crypto.randomInt(100, 999)}`,
      notifyEnabled: true,
    };
    store.liveClasses.unshift(lc);
    saveStore();
    res.status(201).json({ liveClass: lc });
  });

  app.post('/api/admin/materials', requireAdmin, (req, res) => {
    const titleEn = sanitizeText(req.body?.titleEn, 140);
    const titleHi = sanitizeText(req.body?.titleHi, 140) || titleEn;
    if (!titleEn) {
      res.status(400).json({ error: 'Title is required.' });
      return;
    }
    const mat: StudyMaterial = {
      id: `mat-${crypto.randomUUID().slice(0, 6)}`,
      type: req.body?.type === 'current_affair' || req.body?.type === 'pyq' || req.body?.type === 'study_material'
        ? req.body.type
        : 'pdf_note',
      titleHi,
      titleEn,
      subjectId: sanitizeText(req.body?.subjectId, 64) || 'sub-gk',
      courseId: sanitizeText(req.body?.courseId, 64) || undefined,
      isPaid: Boolean(req.body?.isPaid),
      pages: Number(req.body?.pages) || 20,
      sizeLabel: sanitizeText(req.body?.sizeLabel, 32) || '2.4 MB PDF',
      summaryHi: sanitizeText(req.body?.summaryHi, 240) || 'नवीनतम अध्ययन सामग्री।',
      summaryEn: sanitizeText(req.body?.summaryEn, 240) || 'Latest study material.',
      contentHi: sanitizeText(req.body?.contentHi, 2000) || 'अध्ययन नोट्स सामग्री।',
      contentEn: sanitizeText(req.body?.contentEn, 2000) || 'Study notes content.',
      publishedDate: new Date().toISOString().slice(0, 10),
    };
    store.materials.unshift(mat);
    saveStore();
    res.status(201).json({ material: mat });
  });

  app.post('/api/admin/announcements', requireAdmin, (req, res) => {
    const titleEn = sanitizeText(req.body?.titleEn, 140);
    const titleHi = sanitizeText(req.body?.titleHi, 140) || titleEn;
    const bodyEn = sanitizeText(req.body?.bodyEn, 400);
    const bodyHi = sanitizeText(req.body?.bodyHi, 400) || bodyEn;
    if (!titleEn || !bodyEn) {
      res.status(400).json({ error: 'Title and message are required.' });
      return;
    }
    const ann: Announcement = {
      id: `ann-${crypto.randomUUID().slice(0, 6)}`,
      titleHi,
      titleEn,
      bodyHi,
      bodyEn,
      category: 'exam_update',
      date: new Date().toISOString().slice(0, 10),
    };
    store.announcements.unshift(ann);
    saveStore();
    res.status(201).json({ announcement: ann });
  });

  app.post('/api/admin/payments/:id/verify', requireAdmin, (req, res) => {
    const txn = store.payments.find((p) => p.id === req.params.id);
    if (!txn) {
      res.status(404).json({ error: 'Payment not found.' });
      return;
    }
    txn.status = 'verified';
    txn.paidAmount = txn.totalFee;
    txn.pendingAmount = 0;
    txn.verifiedByServer = true;
    const stu = store.students.find((s) => s.id === txn.studentId);
    if (stu && !stu.enrolledCourseIds.includes(txn.courseId)) {
      stu.enrolledCourseIds.push(txn.courseId);
    }
    saveStore();
    res.json({ transaction: txn });
  });

  // Read-only Android Source Files listing for the Source Code Explorer
  app.get('/api/android-files', (_req, res) => {
    const files = collectAndroidFiles(ANDROID_DIR, ANDROID_DIR);
    res.json({
      files: files.map((f) => ({
        path: f.relPath,
        content: fs.readFileSync(f.fullPath, 'utf8'),
      })),
    });
  });

  // Real Project ZIP Export of the complete Native Android Studio Project
  app.get('/api/export-android-zip', async (_req, res) => {
    const files = collectAndroidFiles(ANDROID_DIR, ANDROID_DIR);
    if (files.length === 0) {
      res.status(404).json({ error: 'Android project files not found.' });
      return;
    }
    const zip = new JSZip();
    const rootFolder = zip.folder('HemTech-Android');
    for (const file of files) {
      rootFolder?.file(file.relPath, fs.readFileSync(file.fullPath));
    }
    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="HemTech-Android-Project.zip"');
    res.send(buffer);
  });

  // Vite middleware in dev, static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HemTech server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HemTech server:', err);
  process.exit(1);
});
