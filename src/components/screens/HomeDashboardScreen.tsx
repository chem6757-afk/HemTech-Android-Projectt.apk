import {
  Award,
  Bell,
  BookMarked,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Headphones,
  Layers,
  Megaphone,
  Newspaper,
  Search,
  UserCheck,
  UserCircle2,
  Video,
  Wallet,
} from 'lucide-react';
import type { AndroidScreenId, Language, StudentPublicProfile } from '../../types/hemtech';
import { HemTechLogo } from '../HemTechLogo';

interface HomeDashboardScreenProps {
  lang: Language;
  student: StudentPublicProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadCount: number;
  onNavigate: (screen: AndroidScreenId) => void;
}

interface DashboardItem {
  id: string;
  screen: AndroidScreenId;
  titleHi: string;
  titleEn: string;
  subHi: string;
  subEn: string;
  icon: typeof BookOpen;
  tint: string;
  iconColor: string;
}

export const DASHBOARD_CARDS: DashboardItem[] = [
  {
    id: 'subject',
    screen: 'subjects',
    titleHi: 'विषय',
    titleEn: 'Subject',
    subHi: '11 विषय',
    subEn: '11 Subjects',
    icon: BookOpen,
    tint: 'bg-blue-50',
    iconColor: 'text-[#1557B8]',
  },
  {
    id: 'registration',
    screen: 'registration',
    titleHi: 'छात्र पंजीकरण',
    titleEn: 'Student Registration',
    subHi: 'OTP सत्यापन',
    subEn: 'OTP Verified',
    icon: UserCheck,
    tint: 'bg-orange-50',
    iconColor: 'text-[#F58232]',
  },
  {
    id: 'courses',
    screen: 'courses',
    titleHi: 'कोर्स प्रकार',
    titleEn: 'Course Types',
    subHi: '12 परीक्षा बैच',
    subEn: '12 Exam Batches',
    icon: GraduationCap,
    tint: 'bg-indigo-50',
    iconColor: 'text-indigo-700',
  },
  {
    id: 'fees',
    screen: 'fees',
    titleHi: 'शुल्क एवं भुगतान',
    titleEn: 'Fees',
    subHi: 'UPI रसीद',
    subEn: 'UPI & Receipt',
    icon: Wallet,
    tint: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
  },
  {
    id: 'live',
    screen: 'live_classes',
    titleHi: 'लाइव कक्षाएं',
    titleEn: 'Live Classes',
    subHi: 'आज 2 लाइव',
    subEn: '2 Live Today',
    icon: Video,
    tint: 'bg-rose-50',
    iconColor: 'text-rose-600',
  },
  {
    id: 'tests',
    screen: 'online_tests',
    titleHi: 'ऑनलाइन टेस्ट',
    titleEn: 'Online Test',
    subHi: 'मॉक व दैनिक',
    subEn: 'Mocks & Daily',
    icon: ClipboardCheck,
    tint: 'bg-amber-50',
    iconColor: 'text-amber-700',
  },
  {
    id: 'pdf',
    screen: 'materials',
    titleHi: 'PDF नोट्स',
    titleEn: 'PDF Notes',
    subHi: 'अध्यायवार नोट्स',
    subEn: 'Chapter PDFs',
    icon: FileText,
    tint: 'bg-sky-50',
    iconColor: 'text-sky-700',
  },
  {
    id: 'materials',
    screen: 'materials',
    titleHi: 'अध्ययन सामग्री',
    titleEn: 'Study Materials',
    subHi: 'बुकमार्क व पठन',
    subEn: 'Read & Save',
    icon: BookMarked,
    tint: 'bg-violet-50',
    iconColor: 'text-violet-700',
  },
  {
    id: 'ca',
    screen: 'current_affairs',
    titleHi: 'समसामयिकी',
    titleEn: 'Current Affairs',
    subHi: 'दिसंबर 2026',
    subEn: 'Dec 2026 Digest',
    icon: Newspaper,
    tint: 'bg-teal-50',
    iconColor: 'text-teal-700',
  },
  {
    id: 'pyq',
    screen: 'pyq',
    titleHi: 'पूर्व प्रश्न पत्र',
    titleEn: 'Previous Year Papers',
    subHi: 'हल प्रश्न पत्र',
    subEn: 'Solved PYQs',
    icon: FileSpreadsheet,
    tint: 'bg-cyan-50',
    iconColor: 'text-cyan-700',
  },
  {
    id: 'results',
    screen: 'results',
    titleHi: 'परिणाम',
    titleEn: 'Results',
    subHi: 'रैंक व सटीकता',
    subEn: 'Score & Rank',
    icon: Award,
    tint: 'bg-orange-50',
    iconColor: 'text-[#F58232]',
  },
  {
    id: 'profile',
    screen: 'profile',
    titleHi: 'छात्र प्रोफ़ाइल',
    titleEn: 'Student Profile',
    subHi: 'आईडी व बैच',
    subEn: 'ID & Progress',
    icon: UserCircle2,
    tint: 'bg-blue-50',
    iconColor: 'text-[#1557B8]',
  },
  {
    id: 'attendance',
    screen: 'attendance',
    titleHi: 'उपस्थिति',
    titleEn: 'Attendance',
    subHi: '92% उपस्थिति',
    subEn: '92% Present',
    icon: CalendarCheck,
    tint: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
  },
  {
    id: 'announcements',
    screen: 'announcements',
    titleHi: 'घोषणाएं',
    titleEn: 'Announcements',
    subHi: 'परीक्षा सूचना',
    subEn: 'Exam Updates',
    icon: Megaphone,
    tint: 'bg-indigo-50',
    iconColor: 'text-indigo-700',
  },
  {
    id: 'contact',
    screen: 'contact',
    titleHi: 'संपर्क करें',
    titleEn: 'Contact Us',
    subHi: 'सहायता केंद्र',
    subEn: 'Help Desk',
    icon: Headphones,
    tint: 'bg-slate-100',
    iconColor: 'text-slate-700',
  },
];

export function HomeDashboardScreen({
  lang,
  student,
  searchQuery,
  onSearchChange,
  unreadCount,
  onNavigate,
}: HomeDashboardScreenProps) {
  const filteredCards = DASHBOARD_CARDS.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.titleHi.toLowerCase().includes(q) ||
      c.titleEn.toLowerCase().includes(q) ||
      c.subHi.toLowerCase().includes(q) ||
      c.subEn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#F4F7FC] min-h-full pb-4">
      {/* Top Curved Royal Blue Header inspired by modern Material 3 education apps */}
      <div className="bg-[#1557B8] text-white px-4 pt-3 pb-5 rounded-b-3xl shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <HemTechLogo size={30} inverted />
          <button
            type="button"
            onClick={() => onNavigate('announcements')}
            aria-label={lang === 'hi' ? 'सूचनाएं देखें' : 'View notifications'}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5 text-white" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 text-[10px] font-bold bg-[#F58232] text-white rounded-full px-1.5 leading-4 tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-blue-100">
              {lang === 'hi' ? 'आपका स्वागत है,' : 'Welcome back,'}
            </p>
            <h2 className="text-base font-bold truncate text-white">
              {student.fullName}
            </h2>
            <p className="text-[11px] text-blue-100/90 mt-0.5 truncate">
              {student.id} · {student.targetExam}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="shrink-0 w-11 h-11 rounded-full overflow-hidden border-2 border-white/70 bg-blue-800 cursor-pointer"
          >
            <img
              src={student.avatarUrl}
              alt={student.fullName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
        </div>

        {/* Search bar */}
        <div className="mt-3.5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'विषय, कोर्स, टेस्ट या नोट्स खोजें...'
                : 'Search subjects, courses, tests, notes...'
            }
            className="w-full bg-white text-[#0F1E3D] placeholder:text-slate-400 text-xs rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#F58232]"
          />
        </div>
      </div>

      {/* Hero Uttarakhand Competitive Banner */}
      <div className="px-4 mt-3.5">
        <div className="relative rounded-2xl overflow-hidden shadow-sm bg-[#0F1E3D] h-28">
          <img
            src="/src/assets/images/uttarakhand_hero_banner_1796554148241.jpg"
            alt="Uttarakhand Competitive Exam Preparation"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F1E3D]/90 via-[#0F1E3D]/65 to-transparent p-3.5 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#F58232]">
                {lang === 'hi' ? 'आपकी सफलता, हमारा संकल्प।' : 'Your Success, Our Mission.'}
              </p>
              <h3 className="text-sm font-bold text-white leading-snug mt-0.5 max-w-[220px]">
                {lang === 'hi'
                  ? 'UKPSC · UKSSSC · पटवारी 2026 बैच'
                  : 'UKPSC · UKSSSC · Patwari 2026'}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('live_classes')}
                className="px-3 py-1.5 rounded-lg bg-[#F58232] hover:bg-[#e17022] text-white text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                {lang === 'hi' ? 'लाइव क्लास जुड़ें' : 'Join Live Class'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('online_tests')}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                {lang === 'hi' ? 'दैनिक टेस्ट' : 'Daily Test'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 15 Main Dashboard Cards */}
      <div className="px-4 mt-4">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-sm font-bold text-[#0F1E3D] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#1557B8]" />
            <span>{lang === 'hi' ? 'मुख्य शिक्षण सेवाएं (15)' : 'Learning Modules (15)'}</span>
          </h3>
          <span className="text-[11px] text-slate-500 tabular-nums">
            {filteredCards.length} / 15
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {filteredCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.screen)}
                className="bg-white rounded-2xl p-3 shadow-xs hover:shadow-md active:scale-[0.98] transition-all text-left flex flex-col justify-between min-h-[92px] cursor-pointer"
              >
                <div
                  className={`w-9 h-9 rounded-xl ${card.tint} flex items-center justify-center mb-2`}
                >
                  <Icon className={`w-4.5 h-4.5 ${card.iconColor}`} />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0F1E3D] leading-tight line-clamp-2">
                    {lang === 'hi' ? card.titleHi : card.titleEn}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                    {lang === 'hi' ? card.subHi : card.subEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {filteredCards.length === 0 && (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 mt-2">
            {lang === 'hi'
              ? 'कोई परिणाम नहीं मिला। कृपया खोज शब्द बदलें।'
              : 'No matching dashboard modules found.'}
          </div>
        )}
      </div>
    </div>
  );
}
