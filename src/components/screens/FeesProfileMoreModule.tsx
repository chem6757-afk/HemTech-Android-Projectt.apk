import {
  Award,
  Bookmark,
  BookmarkCheck,
  CalendarCheck,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Headphones,
  Lock,
  Megaphone,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AndroidScreenId,
  Announcement,
  Course,
  Language,
  PaymentTransaction,
  StudentPublicProfile,
  StudyMaterial,
  TestAttempt,
} from '../../types/hemtech';

interface FeesModuleProps {
  lang: Language;
  courses: Course[];
  payments: PaymentTransaction[];
  authToken: string | null;
  preselectedCourseId: string | null;
  onPaymentVerified: (txn: PaymentTransaction, courseId: string) => void;
}

export function FeesPaymentModule({
  lang,
  courses,
  payments,
  authToken,
  preselectedCourseId,
  onPaymentVerified,
}: FeesModuleProps) {
  const [selectedCourseId, setSelectedCourseId] = useState(
    preselectedCourseId || courses[0]?.id || 'crs-ukpcs'
  );
  const [method, setMethod] = useState<'UPI' | 'NetBanking' | 'Debit Card'>('UPI');
  const [pendingTxn, setPendingTxn] = useState<{
    txn: PaymentTransaction;
    upiIntentUri: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  function downloadReceipt(txn: PaymentTransaction) {
    const lines = [
      '========================================',
      '           HEMTECH EDUCATION            ',
      '     Your Success, Our Mission.         ',
      '        OFFICIAL PAYMENT RECEIPT        ',
      '========================================',
      `Transaction ID : ${txn.id}`,
      `Student ID     : ${txn.studentId}`,
      `Student Name   : ${txn.studentName}`,
      `Course         : ${txn.courseNameEn} (${txn.courseNameHi})`,
      `Total Fees     : INR ${txn.totalFee}`,
      `Paid Amount    : INR ${txn.paidAmount}`,
      `Pending Amount : INR ${txn.pendingAmount}`,
      `Payment Method : ${txn.method}`,
      `Gateway Ref    : ${txn.upiRef || 'Server Verified'}`,
      `Payment Date   : ${txn.paymentDate}`,
      `Status         : ${txn.status.toUpperCase()}`,
      '========================================',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HemTech-Receipt-${txn.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleInitiate() {
    if (!selectedCourse) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ courseId: selectedCourse.id, method }),
      });
      const data = await res.json();
      if (res.ok) {
        setPendingTxn({ txn: data.transaction, upiIntentUri: data.upiIntentUri });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyPayment() {
    if (!pendingTxn) return;
    setBusy(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers,
        body: JSON.stringify({ transactionId: pendingTxn.txn.id }),
      });
      const data = await res.json();
      if (res.ok) {
        onPaymentVerified(data.transaction, data.enrolledCourseId);
        setPendingTxn(null);
        setStatusMsg(
          lang === 'hi'
            ? 'सर्वर द्वारा भुगतान सत्यापित! कोर्स सक्रिय कर दिया गया है।'
            : 'Payment verified server-side! Course access activated.'
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      <div>
        <h2 className="text-base font-bold text-[#0F1E3D]">
          {lang === 'hi' ? 'शुल्क एवं सुरक्षित भुगतान' : 'Fees & Secure Payment'}
        </h2>
        <p className="text-xs text-slate-500">
          {lang === 'hi'
            ? 'UPI एवं बैंकिंग से भुगतान करें (कोई कार्ड/PIN विवरण संग्रहीत नहीं)'
            : 'UPI & Banking checkout · No card details or UPI PINs are stored'}
        </p>
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl p-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Checkout Card */}
      <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0F1E3D]">
          <Wallet className="w-4 h-4 text-[#1557B8]" />
          <span>{lang === 'hi' ? 'कोर्स शुल्क भुगतान' : 'Course Fee Checkout'}</span>
        </div>

        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {lang === 'hi' ? c.nameHi : c.nameEn} — ₹{c.discountFee}
            </option>
          ))}
        </select>

        {selectedCourse && (
          <div className="bg-[#F4F7FC] rounded-xl p-3 flex items-center justify-between text-xs">
            <span className="text-slate-600">{lang === 'hi' ? 'देय शुल्क' : 'Payable Fee'}</span>
            <span className="text-base font-extrabold text-[#1557B8] tabular-nums">
              ₹{selectedCourse.discountFee.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {(['UPI', 'NetBanking', 'Debit Card'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                method === m
                  ? 'border-[#1557B8] bg-blue-50 text-[#1557B8]'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {!pendingTxn ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleInitiate}
            className="w-full py-2.5 rounded-xl bg-[#F58232] hover:bg-[#e17022] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {lang === 'hi' ? `${method} से भुगतान प्रारंभ करें` : `Proceed with ${method}`}
          </button>
        ) : (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1557B8]">Order: {pendingTxn.txn.id}</span>
              <span className="font-mono font-bold tabular-nums">₹{pendingTxn.txn.totalFee}</span>
            </div>
            <p className="text-[11px] text-slate-600 break-all font-mono">
              {pendingTxn.upiIntentUri}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={handleVerifyPayment}
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {lang === 'hi'
                  ? 'सर्वर भुगतान सत्यापन पूर्ण करें'
                  : 'Complete Server-Side Verification'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Payment Ledger & Receipts */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-[#0F1E3D] px-1">
          {lang === 'hi' ? 'भुगतान इतिहास एवं रसीद' : 'Fee Ledger & Downloadable Receipts'}
        </h3>
        {payments.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0F1E3D] truncate">
                  {lang === 'hi' ? p.courseNameHi : p.courseNameEn}
                </p>
                <p className="text-[11px] font-mono text-slate-500 tabular-nums mt-0.5">
                  {p.id} · {p.paymentDate} · {p.method}
                </p>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                  p.status === 'verified'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {p.status === 'verified' ? 'Paid / Verified' : 'Pending'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] bg-[#F4F7FC] rounded-xl p-2.5 tabular-nums">
              <div>
                <div className="text-slate-500">Total</div>
                <div className="font-bold text-[#0F1E3D]">₹{p.totalFee}</div>
              </div>
              <div>
                <div className="text-slate-500">Paid</div>
                <div className="font-bold text-emerald-700">₹{p.paidAmount}</div>
              </div>
              <div>
                <div className="text-slate-500">Pending</div>
                <div className="font-bold text-[#F58232]">₹{p.pendingAmount}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => downloadReceipt(p)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1557B8] hover:underline cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'रसीद डाउनलोड करें' : 'Download Payment Receipt'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MaterialsModuleProps {
  lang: Language;
  materials: StudyMaterial[];
  initialFilter: 'all' | 'pdf_note' | 'study_material' | 'current_affair' | 'pyq';
  bookmarkedIds: string[];
  authToken: string | null;
  isPreviewSample: boolean;
  onToggleBookmark: (id: string) => void;
  onNavigate: (screen: AndroidScreenId) => void;
}

export function MaterialsModule({
  lang,
  materials,
  initialFilter,
  bookmarkedIds,
  authToken,
  isPreviewSample,
  onToggleBookmark,
  onNavigate,
}: MaterialsModuleProps) {
  const [filter, setFilter] = useState(initialFilter);
  const [query, setQuery] = useState('');
  const [openedNote, setOpenedNote] = useState<{
    titleHi: string;
    titleEn: string;
    contentHi: string;
    contentEn: string;
  } | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);

  const visible = materials.filter((m) => {
    const matchesTab = filter === 'all' ? true : m.type === filter;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.titleHi.toLowerCase().includes(q) ||
      m.titleEn.toLowerCase().includes(q) ||
      m.summaryHi.toLowerCase().includes(q) ||
      m.summaryEn.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  async function openMaterial(m: StudyMaterial) {
    setAccessError(null);
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const url = `/api/materials/${m.id}/access${isPreviewSample ? '?preview=1' : ''}`;
    const res = await fetch(url, { headers });
    const data = await res.json();
    if (!res.ok) {
      setAccessError(data.error || 'Paid course enrollment required.');
      return;
    }
    setOpenedNote(data);
  }

  function downloadMaterial(m: StudyMaterial) {
    const text = `${m.titleEn}\n${m.titleHi}\n\n${m.summaryEn}\n${m.summaryHi}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${m.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      <div>
        <h2 className="text-base font-bold text-[#0F1E3D]">
          {lang === 'hi' ? 'PDF नोट्स एवं अध्ययन सामग्री' : 'PDF Notes & Study Materials'}
        </h2>
        <p className="text-xs text-slate-500">
          {lang === 'hi'
            ? 'अध्यायवार नोट्स, समसामयिकी एवं पूर्व प्रश्न पत्र'
            : 'Search, bookmark, read & download authorized study packs'}
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'hi' ? 'अध्ययन सामग्री खोजें...' : 'Search study materials...'}
          className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
        />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['all', lang === 'hi' ? 'सभी' : 'All'],
            ['pdf_note', 'PDF Notes'],
            ['study_material', lang === 'hi' ? 'अध्ययन पैक' : 'Study Packs'],
            ['current_affair', lang === 'hi' ? 'समसामयिकी' : 'Current Affairs'],
            ['pyq', 'PYQs'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              filter === k ? 'bg-[#1557B8] text-white' : 'bg-white text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {accessError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 space-y-2">
          <p className="font-semibold">{accessError}</p>
          <button
            type="button"
            onClick={() => onNavigate('fees')}
            className="px-3 py-1.5 rounded-lg bg-[#F58232] text-white font-bold cursor-pointer"
          >
            {lang === 'hi' ? 'कोर्स अनलॉक करें' : 'Unlock via Fees'}
          </button>
        </div>
      )}

      {openedNote && (
        <div className="bg-white border border-blue-200 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-[#1557B8]">
              {lang === 'hi' ? openedNote.titleHi : openedNote.titleEn}
            </h3>
            <button
              type="button"
              onClick={() => setOpenedNote(null)}
              className="text-xs text-slate-500 hover:text-[#0F1E3D] cursor-pointer"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
          <p className="text-xs text-[#0F1E3D] leading-relaxed bg-[#F4F7FC] p-3 rounded-xl">
            {lang === 'hi' ? openedNote.contentHi : openedNote.contentEn}
          </p>
        </div>
      )}

      <div className="space-y-3">
        {visible.map((m) => {
          const isSaved = bookmarkedIds.includes(m.id);
          return (
            <div key={m.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1557B8] flex items-center justify-center shrink-0">
                    <FileText className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-[#0F1E3D] leading-snug">
                      {lang === 'hi' ? m.titleHi : m.titleEn}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {m.pages} Pages · {m.sizeLabel} · {m.isPaid ? 'Paid Course' : 'Free Access'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(m.id)}
                  aria-label="Bookmark"
                  className="p-1.5 text-slate-500 hover:text-[#F58232] cursor-pointer"
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-4.5 h-4.5 text-[#F58232]" />
                  ) : (
                    <Bookmark className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-600">
                {lang === 'hi' ? m.summaryHi : m.summaryEn}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openMaterial(m)}
                  className="flex-1 py-2 rounded-xl bg-[#1557B8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {m.isPaid && <Lock className="w-3.5 h-3.5" />}
                  <span>{lang === 'hi' ? 'पढ़ें (Open)' : 'Read Notes'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadMaterial(m)}
                  className="px-3 py-2 rounded-xl bg-slate-100 text-[#0F1E3D] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ProfileModuleProps {
  lang: Language;
  student: StudentPublicProfile;
  courses: Course[];
  attempts: TestAttempt[];
  payments: PaymentTransaction[];
  isAuthenticatedStudent: boolean;
  authToken: string | null;
  onProfileUpdated: (student: StudentPublicProfile) => void;
  onNavigate: (screen: AndroidScreenId) => void;
}

export function ProfileModule({
  lang,
  student,
  courses,
  attempts,
  payments,
  isAuthenticatedStudent,
  authToken,
  onProfileUpdated,
  onNavigate,
}: ProfileModuleProps) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(student.fullName);
  const [editExam, setEditExam] = useState(student.targetExam);
  const [saving, setSaving] = useState(false);

  const enrolledCourses = courses.filter((c) => student.enrolledCourseIds.includes(c.id));
  const avgAccuracy =
    attempts.length > 0
      ? Math.round(attempts.reduce((a, b) => a + b.accuracy, 0) / attempts.length)
      : 0;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isAuthenticatedStudent && authToken) {
        const res = await fetch('/api/student/me', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ fullName: editName, targetExam: editExam }),
        });
        const data = await res.json();
        if (res.ok && data.student) {
          onProfileUpdated(data.student);
          setEditing(false);
        }
      } else {
        onProfileUpdated({ ...student, fullName: editName, targetExam: editExam });
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      <div className="bg-[#1557B8] text-white rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
        <img
          src={student.avatarUrl}
          alt={student.fullName}
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-2xl object-cover border-2 border-white/70 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold truncate">{student.fullName}</h2>
          <p className="text-xs font-mono text-orange-300 tabular-nums">{student.id}</p>
          <p className="text-[11px] text-blue-100 mt-0.5 truncate">{student.targetExam}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          aria-label="Edit Profile"
          className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
        >
          <Edit3 className="w-4 h-4" />
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl p-4 shadow-xs space-y-2.5">
          <h3 className="text-xs font-bold text-[#0F1E3D]">
            {lang === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}
          </h3>
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={editExam}
            onChange={(e) => setEditExam(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 rounded-xl bg-[#F58232] text-white text-xs font-bold cursor-pointer"
          >
            {lang === 'hi' ? 'सहेजें' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="bg-white rounded-2xl p-3 shadow-xs">
          <div className="text-base font-extrabold text-[#1557B8] tabular-nums">
            {student.attendancePercent}%
          </div>
          <div className="text-[11px] text-slate-500">Attendance</div>
        </div>
        <div className="bg-white rounded-2xl p-3 shadow-xs">
          <div className="text-base font-extrabold text-[#F58232] tabular-nums">{avgAccuracy}%</div>
          <div className="text-[11px] text-slate-500">Test Avg</div>
        </div>
        <div className="bg-white rounded-2xl p-3 shadow-xs">
          <div className="text-base font-extrabold text-emerald-700 tabular-nums">
            {enrolledCourses.length}
          </div>
          <div className="text-[11px] text-slate-500">Courses</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-xs space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-500">Mobile</span>
          <span className="font-mono font-semibold text-[#0F1E3D]">{student.mobile}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Email</span>
          <span className="font-semibold text-[#0F1E3D] truncate max-w-[190px]">{student.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Enrolled Batches</span>
          <span className="font-semibold text-[#1557B8]">
            {enrolledCourses.length > 0
              ? enrolledCourses.map((c) => c.shortCode).join(', ')
              : 'None'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Payments</span>
          <span className="font-semibold text-[#0F1E3D] tabular-nums">
            {payments.length} Transactions
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('registration')}
          className="py-2.5 px-3 rounded-xl bg-white shadow-xs text-xs font-bold text-[#1557B8] cursor-pointer"
        >
          {isAuthenticatedStudent
            ? lang === 'hi'
              ? 'खाता सेटिंग्स'
              : 'Account Settings'
            : lang === 'hi'
            ? 'छात्र पंजीकरण / लॉगिन'
            : 'Register / Sign In'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="py-2.5 px-3 rounded-xl bg-white shadow-xs text-xs font-bold text-[#F58232] cursor-pointer"
        >
          {lang === 'hi' ? 'उपस्थिति लॉग' : 'Attendance Log'}
        </button>
      </div>
    </div>
  );
}

export function UtilityScreensModule({
  screen,
  lang,
  student,
  attempts,
  announcements,
}: {
  screen: 'attendance' | 'results' | 'announcements' | 'contact';
  lang: Language;
  student: StudentPublicProfile;
  attempts: TestAttempt[];
  announcements: Announcement[];
}) {
  const [name, setName] = useState(student.fullName);
  const [mobile, setMobile] = useState(student.mobile);
  const [message, setMessage] = useState('');
  const [ticketSent, setTicketSent] = useState<string | null>(null);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, mobile, message }),
    });
    const data = await res.json();
    if (res.ok) {
      setTicketSent(data.ticket.id);
      setMessage('');
    }
  }

  if (screen === 'attendance') {
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3">
        <div className="bg-white rounded-2xl p-4 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-5 h-5 text-emerald-700" />
            <div>
              <h2 className="text-sm font-bold text-[#0F1E3D]">
                {lang === 'hi' ? 'उपस्थिति विवरण' : 'Class Attendance'}
              </h2>
              <p className="text-[11px] text-slate-500">Live & Recorded Sessions</p>
            </div>
          </div>
          <span className="text-lg font-extrabold text-emerald-700 tabular-nums">
            {student.attendancePercent}%
          </span>
        </div>
        <div className="space-y-2">
          {student.attendanceLog.map((log, i) => (
            <div key={i} className="bg-white rounded-2xl p-3.5 shadow-xs flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-[#0F1E3D]">{log.topic}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">{log.date}</p>
              </div>
              <span
                className={`font-bold text-[11px] ${
                  log.status === 'present' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {log.status === 'present' ? 'Present' : 'Absent'}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (screen === 'results') {
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3">
        <h2 className="text-base font-bold text-[#0F1E3D] flex items-center gap-2">
          <Award className="w-5 h-5 text-[#F58232]" />
          <span>{lang === 'hi' ? 'परीक्षा परिणाम' : 'Test Results & Analytics'}</span>
        </h2>
        {attempts.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl p-4 shadow-xs flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <p className="text-xs font-bold text-[#0F1E3D] truncate">
                {lang === 'hi' ? a.testTitleHi : a.testTitleEn}
              </p>
              <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                {a.correctCount}/{a.totalQuestions} Correct · {a.accuracy}% Accuracy
              </p>
            </div>
            <span className="text-sm font-extrabold text-[#1557B8] tabular-nums shrink-0">
              {a.score}/{a.totalMarks}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (screen === 'announcements') {
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3">
        <h2 className="text-base font-bold text-[#0F1E3D] flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#1557B8]" />
          <span>{lang === 'hi' ? 'सूचनाएं एवं घोषणाएं' : 'Notifications & Announcements'}</span>
        </h2>
        {announcements.map((ann) => (
          <div key={ann.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-1.5">
            <p className="text-[11px] text-[#F58232] font-semibold tabular-nums">{ann.date}</p>
            <h3 className="text-sm font-bold text-[#0F1E3D]">
              {lang === 'hi' ? ann.titleHi : ann.titleEn}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === 'hi' ? ann.bodyHi : ann.bodyEn}
            </p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-[#0F1E3D] flex items-center gap-2">
          <Headphones className="w-5 h-5 text-[#1557B8]" />
          <span>{lang === 'hi' ? 'संपर्क करें (HemTech Help Desk)' : 'Contact HemTech Support'}</span>
        </h2>
        <p className="text-xs text-slate-600">
          Dehradun & Haldwani Uttarakhand Support Center · support@hemtech.edu.in
        </p>

        {ticketSent && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3">
            Support Ticket Created: <span className="font-mono font-bold">{ticketSent}</span>
          </div>
        )}

        <form onSubmit={handleContactSubmit} className="space-y-2.5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Mobile Number"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
          />
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={lang === 'hi' ? 'अपना प्रश्न या संदेश लिखें...' : 'Write your query...'}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1557B8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'संदेश भेजें' : 'Submit Inquiry'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
