import {
  BatteryCharging,
  ClipboardCheck,
  Home,
  LayoutGrid,
  Monitor,
  Smartphone,
  Tablet,
  UserCircle2,
  Video,
  Wallet,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AndroidScreenId,
  Announcement,
  Course,
  Language,
  LiveClass,
  PaymentTransaction,
  StudentPublicProfile,
  StudyMaterial,
  Subject,
  TestAttempt,
  TestSeries,
} from '../types/hemtech';
import { LiveClassesModule, OnlineTestsModule } from './screens/ClassesTestsModule';
import { CoursesModule } from './screens/CoursesModule';
import {
  FeesPaymentModule,
  MaterialsModule,
  ProfileModule,
  UtilityScreensModule,
} from './screens/FeesProfileMoreModule';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { RegistrationAuthModule } from './screens/RegistrationAuthModule';
import { SubjectsModule } from './screens/SubjectsModule';

interface AndroidEmulatorShellProps {
  lang: Language;
  subjects: Subject[];
  courses: Course[];
  liveClasses: LiveClass[];
  tests: TestSeries[];
  materials: StudyMaterial[];
  announcements: Announcement[];
  student: StudentPublicProfile;
  isAuthenticatedStudent: boolean;
  authToken: string | null;
  payments: PaymentTransaction[];
  attempts: TestAttempt[];
  onAuthSuccess: (token: string, student: StudentPublicProfile) => void;
  onLogout: () => void;
  onProfileUpdated: (student: StudentPublicProfile) => void;
  onAttemptRecorded: (attempt: TestAttempt) => void;
  onPaymentVerified: (txn: PaymentTransaction, courseId: string) => void;
  onToggleBookmark: (materialId: string) => void;
}

const QUICK_SCREEN_TABS: { id: AndroidScreenId; label: string }[] = [
  { id: 'home', label: '1. Home Dashboard' },
  { id: 'subjects', label: '2. Subject Cards' },
  { id: 'registration', label: '3. Registration' },
  { id: 'otp_verify', label: '4. OTP Verify' },
  { id: 'courses', label: '5. Course Types' },
  { id: 'course_detail', label: '6. Course Details' },
  { id: 'live_classes', label: '7. Live Classes' },
  { id: 'online_tests', label: '8. Online Tests' },
  { id: 'fees', label: '9. Fees & Payment' },
  { id: 'profile', label: '10. Student Profile' },
];

export function AndroidEmulatorShell({
  lang,
  subjects,
  courses,
  liveClasses,
  tests,
  materials,
  announcements,
  student,
  isAuthenticatedStudent,
  authToken,
  payments,
  attempts,
  onAuthSuccess,
  onLogout,
  onProfileUpdated,
  onAttemptRecorded,
  onPaymentVerified,
  onToggleBookmark,
}: AndroidEmulatorShellProps) {
  const [deviceMode, setDeviceMode] = useState<'phone' | 'tablet' | 'three_phone'>('phone');
  const [activeScreen, setActiveScreen] = useState<AndroidScreenId>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [checkoutCourseId, setCheckoutCourseId] = useState<string | null>(null);

  function navigateTo(screen: AndroidScreenId) {
    if (screen === 'course_detail') {
      setSelectedCourseId((prev) => prev || courses[0]?.id || null);
      setActiveScreen('courses');
      return;
    }
    if (screen === 'subject_detail') {
      setSelectedSubjectId((prev) => prev || subjects[0]?.id || null);
      setActiveScreen('subjects');
      return;
    }
    if (screen === 'courses') {
      setSelectedCourseId(null);
    }
    if (screen === 'subjects') {
      setSelectedSubjectId(null);
    }
    setActiveScreen(screen);
  }

  function renderAndroidScreenContent(forcedScreen?: AndroidScreenId) {
    const scr = forcedScreen || activeScreen;
    switch (scr) {
      case 'home':
        return (
          <HomeDashboardScreen
            lang={lang}
            student={student}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            unreadCount={announcements.length}
            onNavigate={navigateTo}
          />
        );
      case 'subjects':
      case 'subject_detail':
        return (
          <SubjectsModule
            lang={lang}
            subjects={subjects}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={setSelectedSubjectId}
            onNavigate={navigateTo}
          />
        );
      case 'registration':
      case 'otp_verify':
        return (
          <RegistrationAuthModule
            lang={lang}
            mode={scr}
            isAuthenticatedStudent={isAuthenticatedStudent}
            student={student}
            onAuthSuccess={onAuthSuccess}
            onLogout={onLogout}
            onNavigate={navigateTo}
          />
        );
      case 'courses':
      case 'course_detail':
        return (
          <CoursesModule
            lang={lang}
            courses={courses}
            subjects={subjects}
            enrolledCourseIds={student.enrolledCourseIds}
            selectedCourseId={selectedCourseId}
            onSelectCourse={setSelectedCourseId}
            onEnrollCourse={(courseId) => {
              setCheckoutCourseId(courseId);
              setActiveScreen('fees');
            }}
          />
        );
      case 'live_classes':
        return <LiveClassesModule lang={lang} liveClasses={liveClasses} />;
      case 'online_tests':
      case 'test_runner':
        return (
          <OnlineTestsModule
            lang={lang}
            tests={tests}
            attempts={attempts}
            authToken={authToken}
            onAttemptRecorded={onAttemptRecorded}
          />
        );
      case 'fees':
        return (
          <FeesPaymentModule
            lang={lang}
            courses={courses}
            payments={payments}
            authToken={authToken}
            preselectedCourseId={checkoutCourseId}
            onPaymentVerified={onPaymentVerified}
          />
        );
      case 'materials':
      case 'current_affairs':
      case 'pyq':
        return (
          <MaterialsModule
            lang={lang}
            materials={materials}
            initialFilter={
              scr === 'current_affairs'
                ? 'current_affair'
                : scr === 'pyq'
                ? 'pyq'
                : 'all'
            }
            bookmarkedIds={student.bookmarkedMaterialIds}
            authToken={authToken}
            isPreviewSample={!isAuthenticatedStudent}
            onToggleBookmark={onToggleBookmark}
            onNavigate={navigateTo}
          />
        );
      case 'profile':
        return (
          <ProfileModule
            lang={lang}
            student={student}
            courses={courses}
            attempts={attempts}
            payments={payments}
            isAuthenticatedStudent={isAuthenticatedStudent}
            authToken={authToken}
            onProfileUpdated={onProfileUpdated}
            onNavigate={navigateTo}
          />
        );
      case 'attendance':
      case 'results':
      case 'announcements':
      case 'contact':
        return (
          <UtilityScreensModule
            screen={scr}
            lang={lang}
            student={student}
            attempts={attempts}
            announcements={announcements}
          />
        );
      default:
        return null;
    }
  }

  const bottomTabs: { id: AndroidScreenId; labelHi: string; labelEn: string; icon: typeof Home }[] = [
    { id: 'home', labelHi: 'होम', labelEn: 'Home', icon: Home },
    { id: 'live_classes', labelHi: 'कक्षाएं', labelEn: 'Classes', icon: Video },
    { id: 'online_tests', labelHi: 'टेस्ट', labelEn: 'Tests', icon: ClipboardCheck },
    { id: 'fees', labelHi: 'शुल्क', labelEn: 'Fees', icon: Wallet },
    { id: 'profile', labelHi: 'प्रोफ़ाइल', labelEn: 'Profile', icon: UserCircle2 },
  ];

  const isBottomActive = (tabId: AndroidScreenId) => {
    if (tabId === 'home' && activeScreen === 'home') return true;
    if (tabId === 'live_classes' && activeScreen === 'live_classes') return true;
    if (tabId === 'online_tests' && (activeScreen === 'online_tests' || activeScreen === 'test_runner')) return true;
    if (tabId === 'fees' && activeScreen === 'fees') return true;
    if (tabId === 'profile' && activeScreen === 'profile') return true;
    return false;
  };

  function renderAndroidDeviceFrame(
    titleLabel: string,
    content: React.ReactNode,
    widthClass: string,
    heightClass: string
  ) {
    return (
      <div className={`flex flex-col items-center ${widthClass}`}>
        <div className="w-full rounded-[34px] bg-[#0B1426] p-2.5 shadow-2xl border border-slate-700/80">
          {/* Android Status Bar */}
          <div className="bg-[#1557B8] text-white px-5 pt-2 pb-1 rounded-t-[26px] flex items-center justify-between text-[11px] font-medium">
            <span className="tabular-nums">09:41</span>
            <span className="w-16 h-3.5 rounded-full bg-black/80" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <Wifi className="w-3 h-3" />
              <BatteryCharging className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Scrollable Android Viewport */}
          <div className={`bg-[#F4F7FC] overflow-y-auto android-scroll ${heightClass}`}>
            {content}
          </div>

          {/* Fixed Material 3 Bottom Navigation */}
          <nav
            aria-label="Android Bottom Navigation"
            className="bg-white border-t border-slate-200 px-1.5 py-1.5 rounded-b-[26px] grid grid-cols-5"
          >
            {bottomTabs.map((tab) => {
              const Icon = tab.icon;
              const active = isBottomActive(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateTo(tab.id)}
                  className="flex flex-col items-center justify-center py-1 rounded-xl cursor-pointer"
                >
                  <span
                    className={`px-3 py-0.5 rounded-full transition-colors ${
                      active ? 'bg-orange-100 text-[#F58232]' : 'text-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span
                    className={`text-[10px] mt-0.5 font-semibold ${
                      active ? 'text-[#1557B8]' : 'text-slate-500'
                    }`}
                  >
                    {lang === 'hi' ? tab.labelHi : tab.labelEn}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
        <p className="text-[11px] font-medium text-slate-500 mt-2">{titleLabel}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Emulator Control Bar & Screen Quick-Jumper */}
      <div className="bg-white rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F1E3D]">
            <span>Live Android Emulator Preview</span>
            <span className="text-xs font-normal text-slate-500">
              · {isAuthenticatedStudent ? `Live Student: ${student.id}` : `Preview Sample: ${student.id}`}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Interactive Jetpack Compose preview — click any dashboard module, course, test, or registration flow.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#F4F7FC] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setDeviceMode('phone')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              deviceMode === 'phone' ? 'bg-[#1557B8] text-white' : 'text-slate-600'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Phone</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('tablet')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              deviceMode === 'tablet' ? 'bg-[#1557B8] text-white' : 'text-slate-600'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('three_phone')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              deviceMode === 'three_phone' ? 'bg-[#1557B8] text-white' : 'text-slate-600'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>3-Phone Showcase</span>
          </button>
        </div>
      </div>

      {/* Main Emulator Stage */}
      {deviceMode === 'three_phone' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 justify-items-center py-2">
          {renderAndroidDeviceFrame(
            'Screen 1 · Home Dashboard',
            renderAndroidScreenContent('home'),
            'w-full max-w-[360px]',
            'h-[580px]'
          )}
          {renderAndroidDeviceFrame(
            'Screen 2 · Subjects & Courses',
            renderAndroidScreenContent(
              activeScreen === 'courses' || activeScreen === 'course_detail' ? 'courses' : 'subjects'
            ),
            'w-full max-w-[360px]',
            'h-[580px]'
          )}
          {renderAndroidDeviceFrame(
            'Screen 3 · Tests, Fees & Profile',
            renderAndroidScreenContent(
              activeScreen === 'fees' || activeScreen === 'profile' ? activeScreen : 'online_tests'
            ),
            'w-full max-w-[360px]',
            'h-[580px]'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side: Direct Screen Navigator (10 Required Screens) */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F1E3D]">
              <Monitor className="w-4 h-4 text-[#1557B8]" />
              <span>Emulator Screen Inspector</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {QUICK_SCREEN_TABS.map((tab) => {
                const active =
                  activeScreen === tab.id ||
                  (tab.id === 'course_detail' && activeScreen === 'courses' && selectedCourseId !== null);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTo(tab.id)}
                    className={`text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1557B8] text-white'
                        : 'bg-[#F4F7FC] text-[#0F1E3D] hover:bg-blue-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Side: Interactive Device Frame */}
          <div className="lg:col-span-8 flex justify-center">
            {deviceMode === 'phone'
              ? renderAndroidDeviceFrame(
                  'HemTech Android Smartphone (390dp · Material 3)',
                  renderAndroidScreenContent(),
                  'w-full max-w-[395px]',
                  'h-[630px]'
                )
              : renderAndroidDeviceFrame(
                  'HemTech Android Tablet (820dp Responsive)',
                  renderAndroidScreenContent(),
                  'w-full max-w-[760px]',
                  'h-[630px]'
                )}
          </div>
        </div>
      )}
    </div>
  );
}
