import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Lock,
  Megaphone,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  Course,
  Language,
  PaymentTransaction,
  StudentPublicProfile,
  Subject,
  TeacherProfile,
} from '../types/hemtech';

interface AdminDashboardProps {
  lang: Language;
  courses: Course[];
  subjects: Subject[];
  teachers: TeacherProfile[];
  onCatalogRefresh: () => void;
}

interface AdminOverview {
  students: StudentPublicProfile[];
  payments: PaymentTransaction[];
  stats: {
    registeredStudentsCount: number;
    coursesCount: number;
    subjectsCount: number;
    liveClassesCount: number;
    testsCount: number;
    verifiedRevenue: number;
  };
}

export function AdminDashboard({
  lang,
  courses,
  subjects,
  teachers,
  onCatalogRefresh,
}: AdminDashboardProps) {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [statusMode, setStatusMode] = useState<'loading' | 'claim_required' | 'login'>('loading');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [activeTab, setActiveTab] = useState<'courses' | 'chapters' | 'classes' | 'materials' | 'students' | 'payments' | 'announcements'>('courses');

  // Form states
  const [courseNameEn, setCourseNameEn] = useState('');
  const [courseNameHi, setCourseNameHi] = useState('');
  const [courseFee, setCourseFee] = useState('2499');

  const [chapterSubjectId, setChapterSubjectId] = useState(subjects[0]?.id || 'sub-hindi');
  const [chapterTitleEn, setChapterTitleEn] = useState('');
  const [chapterTitleHi, setChapterTitleHi] = useState('');

  const [classTitleEn, setClassTitleEn] = useState('');
  const [classSubjectId, setClassSubjectId] = useState(subjects[0]?.id || 'sub-gk');
  const [classTime, setClassTime] = useState('07:30 PM');
  const [classTeacher, setClassTeacher] = useState(teachers[0]?.name || 'डॉ. राजेश जोशी');

  const [matTitleEn, setMatTitleEn] = useState('');
  const [matTitleHi, setMatTitleHi] = useState('');
  const [matIsPaid, setMatIsPaid] = useState(false);

  const [annTitleEn, setAnnTitleEn] = useState('');
  const [annBodyEn, setAnnBodyEn] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        setStatusMode(data.configured ? 'login' : 'claim_required');
      })
      .catch(() => setStatusMode('login'));
  }, []);

  async function loadOverview(token: string) {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setOverview(data);
    }
  }

  async function handleAdminAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const endpoint = statusMode === 'claim_required' ? '/api/admin/claim' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed');
      return;
    }
    setAdminToken(data.token);
    setPasscode('');
    await loadOverview(data.token);
  }

  async function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        nameEn: courseNameEn,
        nameHi: courseNameHi || courseNameEn,
        fee: Number(courseFee) + 1000,
        discountFee: Number(courseFee),
      }),
    });
    if (res.ok) {
      setCourseNameEn('');
      setCourseNameHi('');
      setActionMsg('Course added successfully.');
      onCatalogRefresh();
      await loadOverview(adminToken);
    }
  }

  async function handleDeleteCourse(id: string) {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/courses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      onCatalogRefresh();
      await loadOverview(adminToken);
    }
  }

  async function handleAddChapter(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch(`/api/admin/subjects/${chapterSubjectId}/chapters`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        titleEn: chapterTitleEn,
        titleHi: chapterTitleHi || chapterTitleEn,
      }),
    });
    if (res.ok) {
      setChapterTitleEn('');
      setChapterTitleHi('');
      setActionMsg('Chapter added to subject.');
      onCatalogRefresh();
    }
  }

  async function handleScheduleClass(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/live-classes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        titleEn: classTitleEn,
        subjectId: classSubjectId,
        scheduleTime: classTime,
        teacherName: classTeacher,
        status: 'upcoming',
      }),
    });
    if (res.ok) {
      setClassTitleEn('');
      setActionMsg('Live class scheduled.');
      onCatalogRefresh();
    }
  }

  async function handleUploadMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/materials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        titleEn: matTitleEn,
        titleHi: matTitleHi || matTitleEn,
        isPaid: matIsPaid,
        type: 'pdf_note',
      }),
    });
    if (res.ok) {
      setMatTitleEn('');
      setMatTitleHi('');
      setActionMsg('PDF study note published.');
      onCatalogRefresh();
    }
  }

  async function handleSendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        titleEn: annTitleEn,
        bodyEn: annBodyEn,
      }),
    });
    if (res.ok) {
      setAnnTitleEn('');
      setAnnBodyEn('');
      setActionMsg('Notification sent to all students.');
      onCatalogRefresh();
    }
  }

  async function handleVerifyPayment(txnId: string) {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/payments/${txnId}/verify`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setActionMsg(`Payment ${txnId} verified.`);
      await loadOverview(adminToken);
    }
  }

  function exportReportCsv() {
    if (!overview) return;
    const rows = [
      ['Metric', 'Value'],
      ['Registered Students', String(overview.stats.registeredStudentsCount)],
      ['Active Courses', String(overview.stats.coursesCount)],
      ['Subjects', String(overview.stats.subjectsCount)],
      ['Live Classes', String(overview.stats.liveClassesCount)],
      ['Verified Revenue (INR)', String(overview.stats.verifiedRevenue)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HemTech-Admin-Report.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!adminToken) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1557B8] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F1E3D]">
              {statusMode === 'claim_required'
                ? 'First-Run Administrator Setup'
                : 'Administrator Portal Sign In'}
            </h2>
            <p className="text-xs text-slate-500">
              {statusMode === 'claim_required'
                ? 'Set a secure server-hashed passcode (min 8 chars) to claim Admin access.'
                : 'Protected by server-side role verification. Student accounts cannot access Admin controls.'}
            </p>
          </div>
        </div>

        {authError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleAdminAuth} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#0F1E3D] mb-1">
              {statusMode === 'claim_required'
                ? 'Create Administrator Passcode (min 8 characters)'
                : 'Administrator Passcode'}
            </label>
            <input
              type="password"
              required
              minLength={statusMode === 'claim_required' ? 8 : 1}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1557B8] hover:bg-[#0F4291] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            {statusMode === 'claim_required'
              ? 'Claim & Open Admin Dashboard'
              : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top KPIs & Report Download */}
      <div className="bg-white rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0F1E3D]">
            {lang === 'hi' ? 'HemTech एडमिन डैशबोर्ड' : 'HemTech Administrator Console'}
          </h2>
          <p className="text-xs text-slate-500">
            Role-protected management for courses, subjects, chapters, live classes, payments, and students.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={exportReportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F58232] text-white text-xs font-bold hover:bg-[#e17022] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminToken(null)}
            className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-xs">
            <div className="text-xs text-slate-500">Registered Students</div>
            <div className="text-xl font-extrabold text-[#1557B8] tabular-nums mt-1">
              {overview.stats.registeredStudentsCount}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-xs">
            <div className="text-xs text-slate-500">Courses</div>
            <div className="text-xl font-extrabold text-[#0F1E3D] tabular-nums mt-1">
              {overview.stats.coursesCount}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-xs">
            <div className="text-xs text-slate-500">Subjects</div>
            <div className="text-xl font-extrabold text-[#0F1E3D] tabular-nums mt-1">
              {overview.stats.subjectsCount}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-xs">
            <div className="text-xs text-slate-500">Live Classes</div>
            <div className="text-xl font-extrabold text-[#F58232] tabular-nums mt-1">
              {overview.stats.liveClassesCount}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-xs">
            <div className="text-xs text-slate-500">Verified Revenue</div>
            <div className="text-xl font-extrabold text-emerald-700 tabular-nums mt-1">
              ₹{overview.stats.verifiedRevenue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}

      {actionMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            {actionMsg}
          </span>
          <button type="button" onClick={() => setActionMsg(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Admin Module Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['courses', 'Courses', GraduationCap],
            ['chapters', 'Subjects & Chapters', BookOpen],
            ['classes', 'Live Classes', Video],
            ['materials', 'PDF Notes', FileText],
            ['students', 'Students', Users],
            ['payments', 'Payments', Wallet],
            ['announcements', 'Notifications', Megaphone],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === id ? 'bg-[#1557B8] text-white' : 'bg-white text-slate-700 shadow-xs'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleAddCourse} className="bg-white rounded-2xl p-4 shadow-xs space-y-3 h-fit">
            <h3 className="text-sm font-bold text-[#0F1E3D]">Add New Course</h3>
            <input
              type="text"
              required
              value={courseNameEn}
              onChange={(e) => setCourseNameEn(e.target.value)}
              placeholder="Course Name (English)"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={courseNameHi}
              onChange={(e) => setCourseNameHi(e.target.value)}
              placeholder="Course Name (Hindi)"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              value={courseFee}
              onChange={(e) => setCourseFee(e.target.value)}
              placeholder="Discounted Fee (INR)"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#F58232] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Course</span>
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F1E3D]">Active Courses ({courses.length})</h3>
            <div className="divide-y divide-slate-100">
              {courses.map((c) => (
                <div key={c.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#0F1E3D]">{c.nameEn} · {c.nameHi}</div>
                    <div className="text-slate-500 tabular-nums">
                      {c.duration} · ₹{c.discountFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(c.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    aria-label="Delete course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chapters' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleAddChapter} className="bg-white rounded-2xl p-4 shadow-xs space-y-3 h-fit">
            <h3 className="text-sm font-bold text-[#0F1E3D]">Add Chapter to Subject</h3>
            <select
              value={chapterSubjectId}
              onChange={(e) => setChapterSubjectId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameEn} ({s.nameHi})
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={chapterTitleEn}
              onChange={(e) => setChapterTitleEn(e.target.value)}
              placeholder="Chapter Title (English)"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={chapterTitleHi}
              onChange={(e) => setChapterTitleHi(e.target.value)}
              placeholder="Chapter Title (Hindi)"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1557B8] text-white text-xs font-bold cursor-pointer"
            >
              Add Chapter
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-4 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#0F1E3D]">Subjects & Chapters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subjects.map((s) => (
                <div key={s.id} className="border border-slate-100 rounded-xl p-3 text-xs">
                  <div className="font-bold text-[#1557B8]">{s.nameEn}</div>
                  <div className="text-slate-500">{s.chapters.length} Chapters</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'classes' && (
        <form onSubmit={handleScheduleClass} className="bg-white rounded-2xl p-5 shadow-xs space-y-3 max-w-xl">
          <h3 className="text-sm font-bold text-[#0F1E3D]">Schedule Live Class</h3>
          <input
            type="text"
            required
            value={classTitleEn}
            onChange={(e) => setClassTitleEn(e.target.value)}
            placeholder="Class Title"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={classSubjectId}
              onChange={(e) => setClassSubjectId(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.nameEn}</option>
              ))}
            </select>
            <input
              type="text"
              value={classTime}
              onChange={(e) => setClassTime(e.target.value)}
              placeholder="07:30 PM"
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <input
            type="text"
            value={classTeacher}
            onChange={(e) => setClassTeacher(e.target.value)}
            placeholder="Teacher Name"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#F58232] text-white text-xs font-bold cursor-pointer"
          >
            Publish Live Class
          </button>
        </form>
      )}

      {activeTab === 'materials' && (
        <form onSubmit={handleUploadMaterial} className="bg-white rounded-2xl p-5 shadow-xs space-y-3 max-w-xl">
          <h3 className="text-sm font-bold text-[#0F1E3D]">Upload PDF Notes / Study Material</h3>
          <input
            type="text"
            required
            value={matTitleEn}
            onChange={(e) => setMatTitleEn(e.target.value)}
            placeholder="Note Title (English)"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={matTitleHi}
            onChange={(e) => setMatTitleHi(e.target.value)}
            placeholder="Note Title (Hindi)"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <label className="inline-flex items-center gap-2 text-xs text-[#0F1E3D]">
            <input
              type="checkbox"
              checked={matIsPaid}
              onChange={(e) => setMatIsPaid(e.target.checked)}
            />
            <span>Restrict to paid enrolled students only</span>
          </label>
          <div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1557B8] text-white text-xs font-bold cursor-pointer"
            >
              Upload PDF Note
            </button>
          </div>
        </form>
      )}

      {activeTab === 'students' && overview && (
        <div className="bg-white rounded-2xl p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#0F1E3D]">
            Registered Production Students ({overview.students.length})
          </h3>
          {overview.students.length === 0 ? (
            <p className="text-xs text-slate-500">
              No newly registered students yet. Register a student in the Emulator Preview to see live records here (kept strictly separate from preview sample data).
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {overview.students.map((st) => (
                <div key={st.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[#0F1E3D]">{st.fullName}</div>
                    <div className="text-slate-500 font-mono">
                      {st.id} · {st.mobile} · {st.email}
                    </div>
                  </div>
                  <span className="text-emerald-700 font-semibold">{st.targetExam}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && overview && (
        <div className="bg-white rounded-2xl p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#0F1E3D]">Payment Transactions</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {overview.payments.map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#0F1E3D]">
                    {p.studentName} · {p.courseNameEn}
                  </div>
                  <div className="text-slate-500 font-mono tabular-nums">
                    {p.id} · ₹{p.totalFee} · {p.method} · {p.status}
                  </div>
                </div>
                {p.status !== 'verified' ? (
                  <button
                    type="button"
                    onClick={() => handleVerifyPayment(p.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                  >
                    Verify
                  </button>
                ) : (
                  <span className="text-emerald-700 font-bold">Verified</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <form onSubmit={handleSendAnnouncement} className="bg-white rounded-2xl p-5 shadow-xs space-y-3 max-w-xl">
          <h3 className="text-sm font-bold text-[#0F1E3D]">Broadcast Notification / Announcement</h3>
          <input
            type="text"
            required
            value={annTitleEn}
            onChange={(e) => setAnnTitleEn(e.target.value)}
            placeholder="Notification Title"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={3}
            value={annBodyEn}
            onChange={(e) => setAnnBodyEn(e.target.value)}
            placeholder="Announcement message..."
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#F58232] text-white text-xs font-bold cursor-pointer"
          >
            Send Notification
          </button>
        </form>
      )}
    </div>
  );
}
