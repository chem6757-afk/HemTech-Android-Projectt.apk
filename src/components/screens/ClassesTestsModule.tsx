import {
  Award,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  Radio,
  Video,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Language, LiveClass, TestAttempt, TestSeries } from '../../types/hemtech';

interface LiveClassesScreenProps {
  lang: Language;
  liveClasses: LiveClass[];
}

export function LiveClassesModule({ lang, liveClasses }: LiveClassesScreenProps) {
  const [filter, setFilter] = useState<'all' | 'live' | 'upcoming' | 'recorded'>('all');
  const [activeStream, setActiveStream] = useState<LiveClass | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    liveClasses.forEach((c) => {
      init[c.id] = c.notifyEnabled;
    });
    return init;
  });

  const filtered = liveClasses.filter((c) => (filter === 'all' ? true : c.status === filter));

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      <div>
        <h2 className="text-base font-bold text-[#0F1E3D]">
          {lang === 'hi' ? 'लाइव एवं रिकॉर्डेड कक्षाएं' : 'Live & Recorded Classes'}
        </h2>
        <p className="text-xs text-slate-500">
          {lang === 'hi'
            ? 'आज की लाइव कक्षा, आगामी समय-सारिणी और रिकॉर्डेड लेक्चर'
            : "Today's live sessions, upcoming schedule & recorded library"}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white rounded-xl shadow-xs">
        {(
          [
            ['all', lang === 'hi' ? 'सभी' : 'All'],
            ['live', lang === 'hi' ? 'लाइव' : 'Live'],
            ['upcoming', lang === 'hi' ? 'आगामी' : 'Upcoming'],
            ['recorded', lang === 'hi' ? 'रिकॉर्डेड' : 'Recorded'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filter === k ? 'bg-[#1557B8] text-white' : 'text-slate-600 hover:text-[#0F1E3D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Active Classroom Player */}
      {activeStream && (
        <div className="bg-[#0F1E3D] text-white rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F58232]">
              {activeStream.status === 'live' ? 'LIVE CLASSROOM' : 'RECORDED PLAYBACK'} · {activeStream.streamRoomCode}
            </span>
            <button
              type="button"
              onClick={() => setActiveStream(null)}
              className="text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {lang === 'hi' ? 'बाहर निकलें' : 'Leave'}
            </button>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#1557B8] to-[#0B2C66] p-4 flex items-center gap-3">
            <img
              src={activeStream.teacherAvatar}
              alt={activeStream.teacherName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-white/60 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">
                {lang === 'hi' ? activeStream.titleHi : activeStream.titleEn}
              </p>
              <p className="text-[11px] text-blue-100 mt-0.5">
                {activeStream.teacherName} · {activeStream.durationMin} min
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Class Cards */}
      <div className="space-y-3">
        {filtered.map((lc) => {
          const isNotified = Boolean(notifiedIds[lc.id]);
          return (
            <div key={lc.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex items-start gap-3">
                <img
                  src={lc.teacherAvatar}
                  alt={lc.teacherName}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-[#1557B8]">
                      {lang === 'hi' ? lc.subjectNameHi : lc.subjectNameEn}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lc.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{lc.scheduleTime}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0F1E3D] mt-0.5 leading-snug">
                    {lang === 'hi' ? lc.titleHi : lc.titleEn}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{lc.teacherName}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setNotifiedIds((prev) => ({ ...prev, [lc.id]: !prev[lc.id] }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#1557B8] cursor-pointer"
                >
                  {isNotified ? (
                    <>
                      <Bell className="w-4 h-4 text-[#F58232]" />
                      <span>{lang === 'hi' ? 'रिमाइंडर चालू' : 'Reminder On'}</span>
                    </>
                  ) : (
                    <>
                      <BellOff className="w-4 h-4 text-slate-400" />
                      <span>{lang === 'hi' ? 'सूचित करें' : 'Notify Me'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStream(lc)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer ${
                    lc.status === 'live'
                      ? 'bg-[#F58232] hover:bg-[#e17022]'
                      : 'bg-[#1557B8] hover:bg-[#0F4291]'
                  }`}
                >
                  {lc.status === 'live' ? (
                    <>
                      <Radio className="w-3.5 h-3.5" />
                      <span>{lang === 'hi' ? 'अभी जुड़ें (Join Now)' : 'Join Now'}</span>
                    </>
                  ) : lc.status === 'recorded' ? (
                    <>
                      <Video className="w-3.5 h-3.5" />
                      <span>{lang === 'hi' ? 'रिकॉर्डिंग देखें' : 'Watch Recording'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>{lang === 'hi' ? 'कक्षा खोलें' : 'Open Class'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface OnlineTestsModuleProps {
  lang: Language;
  tests: TestSeries[];
  attempts: TestAttempt[];
  authToken: string | null;
  onAttemptRecorded: (attempt: TestAttempt) => void;
}

interface QuestionReview {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanationHi: string;
  explanationEn: string;
}

export function OnlineTestsModule({
  lang,
  tests,
  attempts,
  authToken,
  onAttemptRecorded,
}: OnlineTestsModuleProps) {
  const [category, setCategory] = useState<string>('all');
  const [activeTest, setActiveTest] = useState<TestSeries | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [resultView, setResultView] = useState<{
    attempt: TestAttempt;
    review: QuestionReview[];
    test: TestSeries;
  } | null>(null);

  useEffect(() => {
    if (!activeTest || resultView) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTest, resultView]);

  function startTest(test: TestSeries) {
    setActiveTest(test);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(test.durationSec);
    setResultView(null);
  }

  async function handleSubmitTest() {
    if (!activeTest) return;
    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch(`/api/tests/${activeTest.id}/submit`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok && data.attempt) {
        onAttemptRecorded(data.attempt);
        setResultView({
          attempt: data.attempt,
          review: data.review,
          test: activeTest,
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (resultView) {
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
        <div className="bg-[#1557B8] text-white rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-orange-300">
              {lang === 'hi' ? 'परीक्षा परिणाम' : 'Test Score Summary'}
            </span>
            <button
              type="button"
              onClick={() => {
                setResultView(null);
                setActiveTest(null);
              }}
              className="text-xs text-blue-100 underline cursor-pointer"
            >
              {lang === 'hi' ? 'टेस्ट सूची पर जाएं' : 'Back to Tests'}
            </button>
          </div>
          <h3 className="text-base font-bold">
            {lang === 'hi' ? resultView.attempt.testTitleHi : resultView.attempt.testTitleEn}
          </h3>
          <div className="grid grid-cols-3 gap-2 pt-2 text-center">
            <div className="bg-white/10 rounded-xl p-2">
              <div className="text-lg font-extrabold tabular-nums">
                {resultView.attempt.score}/{resultView.attempt.totalMarks}
              </div>
              <div className="text-[10px] text-blue-100">Score</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2">
              <div className="text-lg font-extrabold tabular-nums">
                {resultView.attempt.correctCount}/{resultView.attempt.totalQuestions}
              </div>
              <div className="text-[10px] text-blue-100">Correct</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2">
              <div className="text-lg font-extrabold tabular-nums">{resultView.attempt.accuracy}%</div>
              <div className="text-[10px] text-blue-100">Accuracy</div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {resultView.test.questions.map((q, idx) => {
            const rev = resultView.review.find((r) => r.questionId === q.id);
            const opts = lang === 'hi' ? q.optionsHi : q.optionsEn;
            return (
              <div key={q.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#0F1E3D]">
                    Q{idx + 1}. {lang === 'hi' ? q.questionHi : q.questionEn}
                  </p>
                  {rev?.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-emerald-700 font-semibold">
                  {lang === 'hi' ? 'सही उत्तर:' : 'Correct Answer:'}{' '}
                  {rev ? opts[rev.correctIndex] : ''}
                </p>
                <p className="text-[11px] text-slate-600 bg-[#F4F7FC] rounded-xl p-2.5">
                  {lang === 'hi' ? rev?.explanationHi : rev?.explanationEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTest) {
    const q = activeTest.questions[currentIdx];
    const opts = lang === 'hi' ? q.optionsHi : q.optionsEn;
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
        <div className="bg-white rounded-2xl p-3.5 shadow-xs flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0F1E3D] truncate">
              {lang === 'hi' ? activeTest.titleHi : activeTest.titleEn}
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Question {currentIdx + 1} of {activeTest.questions.length}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#F58232] bg-orange-50 px-3 py-1.5 rounded-xl tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>
        </div>

        {/* Question Navigation Strip */}
        <div className="bg-white rounded-2xl p-3 shadow-xs flex items-center gap-1.5 flex-wrap">
          {activeTest.questions.map((item, idx) => {
            const answered = typeof answers[item.id] === 'number';
            const isCurr = idx === currentIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                  isCurr
                    ? 'bg-[#1557B8] text-white'
                    : answered
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Active Question */}
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#0F1E3D] leading-snug">
            {currentIdx + 1}. {lang === 'hi' ? q.questionHi : q.questionEn}
          </h3>
          <div className="space-y-2">
            {opts.map((opt, oIdx) => {
              const selected = answers[q.id] === oIdx;
              return (
                <button
                  key={oIdx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#1557B8] bg-blue-50 text-[#1557B8] font-bold'
                      : 'border-slate-200 bg-white text-[#0F1E3D] hover:bg-slate-50'
                  }`}
                >
                  {String.fromCharCode(65 + oIdx)}. {opt}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{lang === 'hi' ? 'पिछला' : 'Previous'}</span>
            </button>

            {currentIdx < activeTest.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(activeTest.questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#1557B8] text-white text-xs font-semibold cursor-pointer"
              >
                <span>{lang === 'hi' ? 'अगला' : 'Next'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitTest}
                className="px-4 py-2 rounded-xl bg-[#F58232] hover:bg-[#e17022] text-white text-xs font-bold cursor-pointer"
              >
                {submitting
                  ? lang === 'hi'
                    ? 'जाँच हो रही है...'
                    : 'Scoring...'
                  : lang === 'hi'
                  ? 'टेस्ट जमा करें'
                  : 'Submit Test'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const categories = [
    ['all', lang === 'hi' ? 'सभी टेस्ट' : 'All Tests'],
    ['uttarakhand_gk', lang === 'hi' ? 'उत्तराखंड GK' : 'Uttarakhand GK'],
    ['daily', lang === 'hi' ? 'दैनिक अभ्यास' : 'Daily Practice'],
    ['weekly', lang === 'hi' ? 'साप्ताहिक' : 'Weekly'],
    ['pyq', lang === 'hi' ? 'पूर्व प्रश्न पत्र' : 'PYQ Papers'],
  ];

  const visibleTests = tests.filter((t) => (category === 'all' ? true : t.category === category));

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      <div>
        <h2 className="text-base font-bold text-[#0F1E3D]">
          {lang === 'hi' ? 'ऑनलाइन टेस्ट सीरीज' : 'Online Test Series'}
        </h2>
        <p className="text-xs text-slate-500">
          {lang === 'hi'
            ? 'दैनिक, साप्ताहिक, मासिक मॉक, विषयवार एवं पूर्व प्रश्न पत्र टेस्ट'
            : 'Daily, Weekly, Monthly Mock, Subject, Course, Uttarakhand GK & PYQ Tests'}
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              category === key
                ? 'bg-[#1557B8] text-white'
                : 'bg-white text-slate-600 hover:text-[#0F1E3D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visibleTests.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F1E3D]">
              {lang === 'hi' ? t.titleHi : t.titleEn}
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
              <span>{t.questions.length} Questions</span>
              <span aria-hidden="true">·</span>
              <span>{Math.round(t.durationSec / 60)} min</span>
              <span aria-hidden="true">·</span>
              <span>{t.totalMarks} Marks</span>
            </div>
            <button
              type="button"
              onClick={() => startTest(t)}
              className="w-full py-2 rounded-xl bg-[#F58232] hover:bg-[#e17022] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'टेस्ट प्रारंभ करें' : 'Start Online Test'}
            </button>
          </div>
        ))}
      </div>

      {attempts.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-2.5">
          <h3 className="text-xs font-bold text-[#0F1E3D] flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#F58232]" />
            <span>{lang === 'hi' ? 'हाल के टेस्ट परिणाम' : 'Recent Result History'}</span>
          </h3>
          {attempts.slice(0, 4).map((att) => (
            <div
              key={att.id}
              className="flex items-center justify-between text-xs py-2 border-t border-slate-100"
            >
              <div className="min-w-0 pr-2">
                <p className="font-semibold text-[#0F1E3D] truncate">
                  {lang === 'hi' ? att.testTitleHi : att.testTitleEn}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {att.submittedAt.slice(0, 10)} · {att.accuracy}% Accuracy
                </p>
              </div>
              <span className="font-mono font-bold text-[#1557B8] tabular-nums shrink-0">
                {att.score}/{att.totalMarks}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
