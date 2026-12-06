import {
  ArrowLeft,
  Atom,
  Award,
  BookOpen,
  BrainCircuit,
  Calculator,
  CheckCircle2,
  ClipboardList,
  FileText,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  PlayCircle,
  Radio,
  Scale,
  Users,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import type { AndroidScreenId, Language, Subject } from '../../types/hemtech';

interface SubjectsModuleProps {
  lang: Language;
  subjects: Subject[];
  selectedSubjectId: string | null;
  onSelectSubject: (id: string | null) => void;
  onNavigate: (screen: AndroidScreenId) => void;
}

const ICON_MAP: Record<string, typeof BookOpen> = {
  'book-open': BookOpen,
  languages: Languages,
  calculator: Calculator,
  'flask-conical': FlaskConical,
  'brain-circuit': BrainCircuit,
  landmark: Landmark,
  scale: Scale,
  users: Users,
  atom: Atom,
  'globe-2': Globe2,
  award: Award,
};

export function SubjectsModule({
  lang,
  subjects,
  selectedSubjectId,
  onSelectSubject,
  onNavigate,
}: SubjectsModuleProps) {
  const [activeLectureTitle, setActiveLectureTitle] = useState<string | null>(null);
  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) || null;

  if (selectedSubject) {
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectSubject(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1557B8] hover:underline min-h-[36px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'hi' ? 'सभी विषय' : 'All Subjects'}</span>
          </button>
          <span className="text-xs font-bold text-[#F58232] tabular-nums">
            {selectedSubject.progress}% {lang === 'hi' ? 'पूर्ण' : 'Complete'}
          </span>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-xs">
          <h2 className="text-base font-bold text-[#0F1E3D]">
            {lang === 'hi' ? selectedSubject.nameHi : selectedSubject.nameEn}
          </h2>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {lang === 'hi' ? selectedSubject.introHi : selectedSubject.introEn}
          </p>
          <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#F58232] rounded-full transition-all"
              style={{ width: `${selectedSubject.progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
            <span>{selectedSubject.chapters.length} {lang === 'hi' ? 'अध्याय' : 'Chapters'}</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'hi' ? 'वीडियो + PDF + MCQs' : 'Video + PDF + MCQs'}</span>
          </div>
        </div>

        {activeLectureTitle && (
          <div className="bg-[#0F1E3D] text-white rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F58232]">
                {lang === 'hi' ? 'रिकॉर्डेड कक्षा प्लेयर' : 'Recorded Lecture Player'}
              </span>
              <button
                type="button"
                onClick={() => setActiveLectureTitle(null)}
                className="text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {lang === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
            <p className="text-sm font-bold">{activeLectureTitle}</p>
            <div className="bg-black/40 rounded-xl h-28 flex flex-col items-center justify-center gap-1.5 text-xs text-blue-100">
              <PlayCircle className="w-8 h-8 text-[#F58232]" />
              <span>HD 1080p · Hindi/English Bilingual Stream Ready</span>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#0F1E3D] px-1">
            {lang === 'hi' ? 'अध्यायवार पाठ्यक्रम एवं सामग्री' : 'Chapter-wise Syllabus & Resources'}
          </h3>
          {selectedSubject.chapters.map((ch, idx) => (
            <div key={ch.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#1557B8]">
                    {lang === 'hi' ? `अध्याय ${idx + 1}` : `Chapter ${idx + 1}`}
                  </p>
                  <h4 className="text-sm font-bold text-[#0F1E3D] mt-0.5">
                    {lang === 'hi' ? ch.titleHi : ch.titleEn}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {lang === 'hi' ? ch.summaryHi : ch.summaryEn}
                  </p>
                </div>
                {ch.completed && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-[#F4F7FC] rounded-xl p-2.5 tabular-nums">
                <div className="flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-[#1557B8]" />
                  <span>{ch.videoCount} Video</span>
                </div>
                <div className="flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-rose-600" />
                  <span>{ch.liveCount} Live</span>
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-[#F58232]" />
                  <span>{ch.pdfNotesCount} PDF</span>
                </div>
                <div className="flex items-center gap-1">
                  <ClipboardList className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{ch.mcqCount} MCQs</span>
                </div>
                <div className="flex items-center gap-1 col-span-2">
                  <span>{ch.recordedCount} Recorded · {ch.practiceCount} Practice Sets</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveLectureTitle(lang === 'hi' ? ch.titleHi : ch.titleEn)}
                  className="py-2 px-2 rounded-xl bg-[#1557B8] text-white text-[11px] font-semibold hover:bg-[#0F4291] transition-colors cursor-pointer"
                >
                  {lang === 'hi' ? 'वीडियो देखें' : 'Watch Video'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('materials')}
                  className="py-2 px-2 rounded-xl bg-blue-50 text-[#1557B8] text-[11px] font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  {lang === 'hi' ? 'PDF नोट्स' : 'PDF Notes'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('online_tests')}
                  className="py-2 px-2 rounded-xl bg-orange-50 text-[#F58232] text-[11px] font-semibold hover:bg-orange-100 transition-colors cursor-pointer"
                >
                  {lang === 'hi' ? 'अध्याय टेस्ट' : 'Chapter Test'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#0F1E3D]">
            {lang === 'hi' ? 'सभी 11 विषय' : 'All 11 Subjects'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'hi'
              ? 'अध्याय, वीडियो, PDF नोट्स और टेस्ट के लिए विषय चुनें'
              : 'Select a subject for syllabus, lectures, PDFs & tests'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {subjects.map((sub) => {
          const Icon = ICON_MAP[sub.iconKey] || BookOpen;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => onSelectSubject(sub.id)}
              className="bg-white rounded-2xl p-3.5 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between gap-2.5 cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: sub.accentHex }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[#0F1E3D] truncate">
                    {lang === 'hi' ? sub.nameHi : sub.nameEn}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {lang === 'hi' ? sub.nameEn : sub.nameHi}
                  </div>
                </div>
                <span className="text-xs font-bold text-[#1557B8] tabular-nums">
                  {sub.progress}%
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${sub.progress}%`,
                      backgroundColor: sub.accentHex,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{sub.chapters.length} {lang === 'hi' ? 'अध्याय' : 'Chapters'}</span>
                  <span className="text-[#F58232] font-semibold">
                    {lang === 'hi' ? 'खोलें →' : 'Open →'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
