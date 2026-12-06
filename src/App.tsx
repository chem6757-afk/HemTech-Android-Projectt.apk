import { BookOpen, Download, GraduationCap, Languages, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AndroidEmulatorShell } from './components/AndroidEmulatorShell';
import { AndroidSourceExplorer } from './components/AndroidSourceExplorer';
import { HemTechLogo } from './components/HemTechLogo';
import type {
  AppCatalogResponse,
  Language,
  PaymentTransaction,
  StudentPublicProfile,
  TestAttempt,
} from './types/hemtech';
import { downloadAndroidProjectZip } from './utils/downloadAndroidZip';

type WorkspaceView = 'emulator' | 'catalog' | 'admin' | 'source';

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceView>('emulator');
  const [lang, setLang] = useState<Language>('hi');
  const [catalog, setCatalog] = useState<AppCatalogResponse | null>(null);
  const [student, setStudent] = useState<StudentPublicProfile | null>(null);
  const [isAuthenticatedStudent, setIsAuthenticatedStudent] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportingZip, setExportingZip] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [catRes, prevRes] = await Promise.all([
        fetch('/api/catalog'),
        fetch('/api/preview/state'),
      ]);
      if (!catRes.ok || !prevRes.ok) {
        throw new Error('Failed to load HemTech data');
      }
      const catData = (await catRes.json()) as AppCatalogResponse;
      const prevData = await prevRes.json();
      setCatalog(catData);
      if (!isAuthenticatedStudent) {
        setStudent(prevData.student);
        setPayments(prevData.payments);
        setAttempts(prevData.attempts);
      }
      setError(null);
    } catch {
      setError('Unable to reach HemTech server. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticatedStudent]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAuthSuccess(token: string, newStudent: StudentPublicProfile) {
    setAuthToken(token);
    setStudent(newStudent);
    setIsAuthenticatedStudent(true);
    const res = await fetch('/api/student/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setStudent(data.student);
      setPayments(data.payments);
      setAttempts(data.attempts);
    }
  }

  async function handleLogout() {
    setAuthToken(null);
    setIsAuthenticatedStudent(false);
    const prevRes = await fetch('/api/preview/state');
    if (prevRes.ok) {
      const prevData = await prevRes.json();
      setStudent(prevData.student);
      setPayments(prevData.payments);
      setAttempts(prevData.attempts);
    }
  }

  async function handleToggleBookmark(materialId: string) {
    if (!student) return;
    const exists = student.bookmarkedMaterialIds.includes(materialId);
    const next = exists
      ? student.bookmarkedMaterialIds.filter((id) => id !== materialId)
      : [...student.bookmarkedMaterialIds, materialId];
    const updated = { ...student, bookmarkedMaterialIds: next };
    setStudent(updated);

    if (isAuthenticatedStudent && authToken) {
      await fetch('/api/student/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ bookmarkedMaterialIds: next }),
      });
    }
  }

  function handlePaymentVerified(txn: PaymentTransaction, courseId: string) {
    setPayments((prev) => [txn, ...prev.filter((p) => p.id !== txn.id)]);
    setStudent((prev) => {
      if (!prev) return prev;
      if (prev.enrolledCourseIds.includes(courseId)) return prev;
      return {
        ...prev,
        enrolledCourseIds: [...prev.enrolledCourseIds, courseId],
      };
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC] text-[#0F1E3D]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#emulator"
            onClick={(e) => {
              e.preventDefault();
              setWorkspace('emulator');
            }}
            className="whitespace-nowrap shrink-0"
          >
            <HemTechLogo size={32} />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            {(
              [
                ['emulator', 'Emulator Preview'],
                ['catalog', 'Courses & Subjects'],
                ['admin', 'Admin Portal'],
                ['source', 'Android Source'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setWorkspace(key)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  workspace === key
                    ? 'text-[#1557B8] border-b-2 border-[#F58232]'
                    : 'hover:text-[#0F1E3D]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={exportingZip}
              onClick={async () => {
                setExportingZip(true);
                try {
                  await downloadAndroidProjectZip();
                } finally {
                  setExportingZip(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1557B8] hover:bg-[#0F4291] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exportingZip ? 'Exporting ZIP...' : 'Export Android ZIP'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Sub-Toolbar (Language Switcher, Mobile Tab Nav & Tagline) */}
      <div className="bg-white/80 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 flex items-center gap-2">
            <span className="font-bold text-[#1557B8]">
              {lang === 'hi' ? 'आपकी सफलता, हमारा संकल्प।' : 'Your Success, Our Mission.'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'hi'
                ? 'उत्तराखंड प्रतियोगी परीक्षा तैयारी मंच'
                : 'Uttarakhand Competitive Exam Platform'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile workspace switcher */}
            <div className="flex md:hidden items-center gap-1 p-1 bg-[#F4F7FC] rounded-lg">
              {(
                [
                  ['emulator', 'Preview'],
                  ['catalog', 'Courses'],
                  ['admin', 'Admin'],
                  ['source', 'Kotlin'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setWorkspace(key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    workspace === key ? 'bg-[#1557B8] text-white' : 'text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F4F7FC] rounded-lg">
              <Languages className="w-3.5 h-3.5 text-[#1557B8] ml-1.5" />
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === 'hi' ? 'bg-[#1557B8] text-white' : 'text-slate-600'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === 'en' ? 'bg-[#1557B8] text-white' : 'text-slate-600'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {loading && (
          <div className="bg-white rounded-2xl p-12 flex flex-col items-center justify-center gap-3 shadow-xs">
            <Loader2 className="w-7 h-7 text-[#1557B8] animate-spin" />
            <p className="text-sm font-semibold text-slate-600">Loading HemTech Platform...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-800">{error}</p>
            <button
              type="button"
              onClick={loadAll}
              className="px-4 py-2 rounded-xl bg-[#1557B8] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && catalog && student && (
          <>
            {workspace === 'emulator' && (
              <AndroidEmulatorShell
                lang={lang}
                subjects={catalog.subjects}
                courses={catalog.courses}
                liveClasses={catalog.liveClasses}
                tests={catalog.tests}
                materials={catalog.materials}
                announcements={catalog.announcements}
                student={student}
                isAuthenticatedStudent={isAuthenticatedStudent}
                authToken={authToken}
                payments={payments}
                attempts={attempts}
                onAuthSuccess={handleAuthSuccess}
                onLogout={handleLogout}
                onProfileUpdated={(updated) => setStudent(updated)}
                onAttemptRecorded={(att) => setAttempts((prev) => [att, ...prev])}
                onPaymentVerified={handlePaymentVerified}
                onToggleBookmark={handleToggleBookmark}
              />
            )}

            {workspace === 'catalog' && (
              <div className="space-y-8">
                {/* Courses Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#0F1E3D] flex items-center gap-2">
                      <GraduationCap className="w-6 h-6 text-[#1557B8]" />
                      <span>
                        {lang === 'hi'
                          ? 'सभी 12 उत्तराखंड प्रतियोगी परीक्षा कोर्स'
                          : 'All 12 Uttarakhand Competitive Exam Courses'}
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setWorkspace('emulator')}
                      className="text-xs font-bold text-[#F58232] hover:underline cursor-pointer"
                    >
                      {lang === 'hi' ? 'एमुलेटर में खोलें →' : 'Open in Emulator →'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {catalog.courses.map((course) => (
                      <div key={course.id} className="bg-white rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-[#F58232]">
                            {course.shortCode} · {course.duration}
                          </div>
                          <h3 className="text-base font-bold text-[#0F1E3D] mt-1">
                            {lang === 'hi' ? course.nameHi : course.nameEn}
                          </h3>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                            {lang === 'hi' ? course.overviewHi : course.overviewEn}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="text-slate-500 tabular-nums">
                            {course.videoCount} Videos · {course.practiceTestCount} Tests
                          </span>
                          <span className="text-base font-extrabold text-[#1557B8] tabular-nums">
                            ₹{course.discountFee.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Subjects Section */}
                <section className="space-y-4">
                  <h2 className="text-xl font-bold text-[#0F1E3D] flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-[#F58232]" />
                    <span>
                      {lang === 'hi' ? 'सभी 11 विषय एवं पाठ्यक्रम' : 'All 11 Subjects & Syllabus'}
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {catalog.subjects.map((sub) => (
                      <div key={sub.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-2">
                        <h3 className="text-sm font-bold text-[#0F1E3D]">
                          {lang === 'hi' ? sub.nameHi : sub.nameEn}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {lang === 'hi' ? sub.introHi : sub.introEn}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 tabular-nums">
                          <span>{sub.chapters.length} Chapters</span>
                          <span className="font-bold text-[#1557B8]">{sub.progress}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {workspace === 'admin' && (
              <AdminDashboard
                lang={lang}
                courses={catalog.courses}
                subjects={catalog.subjects}
                teachers={catalog.teachers}
                onCatalogRefresh={loadAll}
              />
            )}

            {workspace === 'source' && <AndroidSourceExplorer />}
          </>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>HemTech Education · Your Success, Our Mission.</span>
          <span>Uttarakhand Competitive Exam Preparation (Hindi & English)</span>
        </div>
      </footer>
    </div>
  );
}
