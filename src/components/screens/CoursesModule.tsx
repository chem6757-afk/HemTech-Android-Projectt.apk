import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  PlaySquare,
} from 'lucide-react';
import type { Course, Language, Subject } from '../../types/hemtech';

interface CoursesModuleProps {
  lang: Language;
  courses: Course[];
  subjects: Subject[];
  enrolledCourseIds: string[];
  selectedCourseId: string | null;
  onSelectCourse: (id: string | null) => void;
  onEnrollCourse: (courseId: string) => void;
}

export function CoursesModule({
  lang,
  courses,
  subjects,
  enrolledCourseIds,
  selectedCourseId,
  onSelectCourse,
  onEnrollCourse,
}: CoursesModuleProps) {
  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || null;

  if (selectedCourse) {
    const isEnrolled = enrolledCourseIds.includes(selectedCourse.id);
    const courseSubjects = subjects.filter((s) => selectedCourse.subjectIds.includes(s.id));
    const progress = isEnrolled ? 44 : 0;

    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
        <button
          type="button"
          onClick={() => onSelectCourse(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1557B8] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'hi' ? 'सभी कोर्स (12)' : 'All Courses (12)'}</span>
        </button>

        <div className="bg-[#1557B8] text-white rounded-2xl p-4 space-y-2 shadow-sm">
          <p className="text-[11px] font-semibold text-orange-300">
            {selectedCourse.shortCode} · {selectedCourse.duration}
          </p>
          <h2 className="text-base font-bold leading-snug">
            {lang === 'hi' ? selectedCourse.nameHi : selectedCourse.nameEn}
          </h2>
          <p className="text-xs text-blue-100 leading-relaxed">
            {lang === 'hi' ? selectedCourse.overviewHi : selectedCourse.overviewEn}
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white rounded-2xl p-3 shadow-xs flex items-center gap-2.5">
            <PlaySquare className="w-5 h-5 text-[#1557B8] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0F1E3D] tabular-nums">{selectedCourse.videoCount}+</div>
              <div className="text-[11px] text-slate-500">{lang === 'hi' ? 'वीडियो कक्षाएं' : 'Video Classes'}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-xs flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#F58232] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0F1E3D] tabular-nums">{selectedCourse.pdfCount}+</div>
              <div className="text-[11px] text-slate-500">{lang === 'hi' ? 'PDF नोट्स' : 'PDF Notes'}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-xs flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0F1E3D] tabular-nums">{selectedCourse.practiceTestCount}</div>
              <div className="text-[11px] text-slate-500">{lang === 'hi' ? 'अभ्यास टेस्ट' : 'Practice Tests'}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-xs flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-indigo-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0F1E3D] tabular-nums">{selectedCourse.pyqCount}</div>
              <div className="text-[11px] text-slate-500">{lang === 'hi' ? 'पूर्व प्रश्न पत्र' : 'PYQ Papers'}</div>
            </div>
          </div>
        </div>

        {/* Eligibility & Syllabus */}
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <div>
            <h3 className="text-xs font-bold text-[#0F1E3D]">
              {lang === 'hi' ? 'पात्रता (Eligibility)' : 'Eligibility'}
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              {lang === 'hi' ? selectedCourse.eligibilityHi : selectedCourse.eligibilityEn}
            </p>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <h3 className="text-xs font-bold text-[#0F1E3D]">
              {lang === 'hi' ? 'मुख्य पाठ्यक्रम (Syllabus)' : 'Course Syllabus'}
            </h3>
            <ul className="mt-1.5 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              {(lang === 'hi' ? selectedCourse.syllabusHi : selectedCourse.syllabusEn).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <h3 className="text-xs font-bold text-[#0F1E3D]">
              {lang === 'hi' ? 'शामिल विषय' : 'Included Subjects'}
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              {courseSubjects.map((s) => (lang === 'hi' ? s.nameHi : s.nameEn)).join(' · ')}
            </p>
          </div>
        </div>

        {/* Learning Progress & Enrollment CTA */}
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0F1E3D]">
              {lang === 'hi' ? 'अध्ययन प्रगति' : 'Learning Progress'}
            </span>
            <span className="font-bold text-[#1557B8] tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#1557B8]" style={{ width: `${progress}%` }} />
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <div className="text-[11px] text-slate-400 line-through tabular-nums">
                ₹{selectedCourse.fee.toLocaleString('en-IN')}
              </div>
              <div className="text-lg font-extrabold text-[#0F1E3D] tabular-nums">
                ₹{selectedCourse.discountFee.toLocaleString('en-IN')}
              </div>
            </div>
            {isEnrolled ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{lang === 'hi' ? 'नामांकित बैच' : 'Enrolled'}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onEnrollCourse(selectedCourse.id)}
                className="px-5 py-2.5 rounded-xl bg-[#F58232] hover:bg-[#e17022] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'अभी नामांकन करें (Pay & Enroll)' : 'Enroll Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3">
      <div>
        <h2 className="text-base font-bold text-[#0F1E3D]">
          {lang === 'hi' ? 'उत्तराखंड प्रतियोगी कोर्स (12)' : 'Uttarakhand Exam Courses (12)'}
        </h2>
        <p className="text-xs text-slate-500">
          {lang === 'hi'
            ? 'सिलेबस, पात्रता व शुल्क देखने के लिए कोर्स चुनें'
            : 'Select any batch for syllabus, eligibility, and enrollment'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {courses.map((course) => {
          const enrolled = enrolledCourseIds.includes(course.id);
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="bg-white rounded-2xl p-4 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between gap-2.5 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1557B8] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0F1E3D] truncate">
                      {lang === 'hi' ? course.nameHi : course.nameEn}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">
                      {lang === 'hi' ? course.nameEn : course.nameHi}
                    </p>
                  </div>
                </div>
                {enrolled && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
              </div>

              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {course.duration}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  {course.videoCount} Videos
                </span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-sm font-extrabold text-[#1557B8] tabular-nums">
                  ₹{course.discountFee.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-semibold text-[#F58232]">
                  {lang === 'hi' ? 'विवरण देखें →' : 'View Details →'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
