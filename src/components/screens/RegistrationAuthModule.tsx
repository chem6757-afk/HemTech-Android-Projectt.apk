import { CheckCircle2, KeyRound, Lock, Mail, Phone, ShieldCheck, UserCheck } from 'lucide-react';
import { useState } from 'react';
import type { AndroidScreenId, Language, StudentPublicProfile } from '../../types/hemtech';

interface RegistrationAuthModuleProps {
  lang: Language;
  mode: 'registration' | 'otp_verify';
  isAuthenticatedStudent: boolean;
  student: StudentPublicProfile;
  onAuthSuccess: (token: string, student: StudentPublicProfile) => void;
  onLogout: () => void;
  onNavigate: (screen: AndroidScreenId) => void;
}

export function RegistrationAuthModule({
  lang,
  mode,
  isAuthenticatedStudent,
  student,
  onAuthSuccess,
  onLogout,
  onNavigate,
}: RegistrationAuthModuleProps) {
  const [authTab, setAuthTab] = useState<'register' | 'login' | 'recover'>('register');

  // Registration inputs
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetExam, setTargetExam] = useState('Uttarakhand PCS');

  // OTP Challenge State
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [sandboxCodes, setSandboxCodes] = useState<{ mobileOtp: string; emailOtp: string } | null>(null);
  const [mobileOtpInput, setMobileOtpInput] = useState('');
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [mobileVerified, setMobileVerified] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  // Login inputs
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Recovery inputs
  const [recoverIdentifier, setRecoverIdentifier] = useState('');
  const [resetId, setResetId] = useState<string | null>(null);
  const [sandboxResetOtp, setSandboxResetOtp] = useState<string | null>(null);
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  async function handleStartRegistration(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, mobile, email, password, targetExam }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Registration failed');
        return;
      }
      setChallengeId(data.challengeId);
      setSandboxCodes(data.sandboxInspector || null);
      setMobileVerified(false);
      setEmailVerified(false);
      onNavigate('otp_verify');
    } catch {
      setErrorMsg('Network error while starting registration.');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyMobile() {
    if (!challengeId) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register/verify-mobile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp: mobileOtpInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid mobile OTP');
        return;
      }
      setMobileVerified(true);
      setInfoMsg(lang === 'hi' ? 'मोबाइल नंबर सत्यापित हो गया।' : 'Mobile number verified.');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyEmail() {
    if (!challengeId) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp: emailOtpInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid email verification code');
        return;
      }
      setEmailVerified(true);
      setInfoMsg(lang === 'hi' ? 'ईमेल सत्यापित हो गया।' : 'Email address verified.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteRegistration() {
    if (!challengeId) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete registration.');
        return;
      }
      setChallengeId(null);
      setSandboxCodes(null);
      onAuthSuccess(data.token, data.student);
      onNavigate('profile');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: loginIdentifier, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Sign-in failed.');
        return;
      }
      onAuthSuccess(data.token, data.student);
      onNavigate('profile');
    } finally {
      setBusy(false);
    }
  }

  async function handleStartRecover(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: recoverIdentifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Account not found.');
        return;
      }
      setResetId(data.resetId);
      setSandboxResetOtp(data.sandboxResetOtp || null);
      setInfoMsg(lang === 'hi' ? 'रीसेट कोड भेजा गया।' : 'Reset code issued.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmRecover(e: React.FormEvent) {
    e.preventDefault();
    if (!resetId) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/recover/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetId, otp: resetOtp, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not reset password.');
        return;
      }
      setResetId(null);
      setSandboxResetOtp(null);
      setAuthTab('login');
      setInfoMsg(lang === 'hi' ? 'पासवर्ड सफलतापूर्वक बदल दिया गया।' : 'Password updated. Please sign in.');
    } finally {
      setBusy(false);
    }
  }

  // OTP Verification Screen
  if (mode === 'otp_verify') {
    return (
      <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#1557B8]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F1E3D]">
                {lang === 'hi' ? 'मोबाइल एवं ईमेल सत्यापन' : 'OTP & Email Verification'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'hi'
                  ? 'पंजीकरण पूर्ण करने हेतु दोनों कोड सत्यापित करें'
                  : 'Verify both mobile OTP and email code to generate Student ID'}
              </p>
            </div>
          </div>

          {!challengeId && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-2">
              <p>
                {lang === 'hi'
                  ? 'सत्यापन कोड प्राप्त करने के लिए पहले छात्र पंजीकरण फ़ॉर्म भरें।'
                  : 'Submit the student registration form first to receive server-generated OTP challenges.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('registration')}
                className="px-3 py-1.5 rounded-lg bg-[#1557B8] text-white font-semibold cursor-pointer"
              >
                {lang === 'hi' ? 'पंजीकरण पर जाएं' : 'Go to Registration'}
              </button>
            </div>
          )}

          {sandboxCodes && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-[#0F1E3D] space-y-1">
              <p className="font-bold text-[#1557B8]">
                {lang === 'hi' ? 'प्रीव्यू सैंडबॉक्स सत्यापन कोड' : 'Preview Sandbox Verification Codes'}
              </p>
              <p className="text-[11px] text-slate-600">
                {lang === 'hi'
                  ? 'बाहरी SMS/SMTP गेटवे कुंजी कॉन्फ़िगर न होने के कारण सर्वर-जनित कोड यहाँ प्रदर्शित हैं:'
                  : 'External SMS/SMTP keys are not configured; server-generated cryptographic codes are shown for testing:'}
              </p>
              <div className="flex items-center gap-4 pt-1 font-mono tabular-nums text-xs font-semibold">
                <span>Mobile OTP: {sandboxCodes.mobileOtp}</span>
                <span>Email Code: {sandboxCodes.emailOtp}</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-2.5">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-2.5">
              {infoMsg}
            </div>
          )}

          {challengeId && (
            <div className="space-y-3 pt-1">
              {/* Mobile OTP step */}
              <div className="bg-[#F4F7FC] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#0F1E3D]">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#1557B8]" />
                    <span>{lang === 'hi' ? 'मोबाइल OTP (6 अंक)' : 'Mobile OTP (6 digits)'}</span>
                  </span>
                  {mobileVerified && (
                    <span className="text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    disabled={mobileVerified}
                    value={mobileOtpInput}
                    onChange={(e) => setMobileOtpInput(e.target.value)}
                    placeholder="6-digit OTP"
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                  />
                  <button
                    type="button"
                    disabled={busy || mobileVerified}
                    onClick={handleVerifyMobile}
                    className="px-3.5 py-2 rounded-lg bg-[#1557B8] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {mobileVerified ? 'Done' : lang === 'hi' ? 'सत्यापित करें' : 'Verify'}
                  </button>
                </div>
              </div>

              {/* Email OTP step */}
              <div className="bg-[#F4F7FC] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#0F1E3D]">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#F58232]" />
                    <span>{lang === 'hi' ? 'ईमेल सत्यापन कोड' : 'Email Verification Code'}</span>
                  </span>
                  {emailVerified && (
                    <span className="text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    disabled={emailVerified}
                    value={emailOtpInput}
                    onChange={(e) => setEmailOtpInput(e.target.value)}
                    placeholder="6-digit Code"
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                  />
                  <button
                    type="button"
                    disabled={busy || emailVerified}
                    onClick={handleVerifyEmail}
                    className="px-3.5 py-2 rounded-lg bg-[#1557B8] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {emailVerified ? 'Done' : lang === 'hi' ? 'सत्यापित करें' : 'Verify'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={busy || !mobileVerified || !emailVerified}
                onClick={handleCompleteRegistration}
                className="w-full py-2.5 rounded-xl bg-[#F58232] hover:bg-[#df6f21] text-white text-xs font-bold disabled:opacity-45 transition-colors cursor-pointer"
              >
                {lang === 'hi'
                  ? 'पंजीकरण पूर्ण करें एवं Student ID प्राप्त करें'
                  : 'Complete Registration & Generate Student ID'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FC] min-h-full p-4 space-y-3.5">
      {isAuthenticatedStudent && (
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-700 font-semibold">
                {lang === 'hi' ? 'सत्यापित छात्र खाता सक्रिय' : 'Verified Student Signed In'}
              </p>
              <h3 className="text-sm font-bold text-[#0F1E3D]">{student.fullName}</h3>
              <p className="text-xs font-mono text-[#1557B8] tabular-nums">{student.id}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              {lang === 'hi' ? 'लॉगआउट' : 'Logout'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3.5">
        <div className="flex items-center gap-2 p-1 bg-[#F4F7FC] rounded-xl">
          {(
            [
              ['register', lang === 'hi' ? 'नया पंजीकरण' : 'Register'],
              ['login', lang === 'hi' ? 'लॉगिन' : 'Login'],
              ['recover', lang === 'hi' ? 'पासवर्ड रीसेट' : 'Recover'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setAuthTab(key);
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authTab === key
                  ? 'bg-[#1557B8] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F1E3D]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-2.5">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-2.5">
            {infoMsg}
          </div>
        )}

        {authTab === 'register' && (
          <form onSubmit={handleStartRegistration} className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#0F1E3D] flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#1557B8]" />
                <span>{lang === 'hi' ? 'छात्र पंजीकरण फ़ॉर्म' : 'Student Registration'}</span>
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {lang === 'hi'
                  ? 'नाम, मोबाइल नंबर और ईमेल अनिवार्य हैं।'
                  : 'Full Name, Mobile Number, and Email Address are compulsory.'}
              </p>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. रोहित सिंह नेगी"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {lang === 'hi' ? 'मोबाइल नंबर (10 अंक) *' : 'Mobile Number (10 digits) *'}
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {lang === 'hi' ? 'पासवर्ड *' : 'Password *'}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {lang === 'hi' ? 'लक्ष्य परीक्षा' : 'Target Examination'}
                </label>
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                >
                  <option>Uttarakhand PCS</option>
                  <option>Lower PCS</option>
                  <option>UKSSSC</option>
                  <option>Patwari</option>
                  <option>Uttarakhand Police</option>
                  <option>Group C / Group D</option>
                  <option>D.El.Ed</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-[#F58232] hover:bg-[#e17022] text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {busy
                ? lang === 'hi'
                  ? 'OTP भेजा जा रहा है...'
                  : 'Sending OTP...'
                : lang === 'hi'
                ? 'OTP एवं ईमेल सत्यापन भेजें'
                : 'Send Mobile OTP & Email Code'}
            </button>
          </form>
        )}

        {authTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3">
            <h2 className="text-base font-bold text-[#0F1E3D] flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-[#1557B8]" />
              <span>{lang === 'hi' ? 'छात्र लॉगिन' : 'Student Sign In'}</span>
            </h2>
            <input
              type="text"
              required
              value={loginIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
              placeholder={lang === 'hi' ? 'ईमेल या मोबाइल नंबर' : 'Email or Mobile Number'}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder={lang === 'hi' ? 'पासवर्ड' : 'Password'}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-[#1557B8] hover:bg-[#0F4291] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'लॉगिन करें' : 'Sign In'}
            </button>
          </form>
        )}

        {authTab === 'recover' && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#0F1E3D] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#F58232]" />
              <span>{lang === 'hi' ? 'पासवर्ड रिकवरी' : 'Password Recovery'}</span>
            </h2>
            {!resetId ? (
              <form onSubmit={handleStartRecover} className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={recoverIdentifier}
                  onChange={(e) => setRecoverIdentifier(e.target.value)}
                  placeholder={lang === 'hi' ? 'पंजीकृत ईमेल या मोबाइल' : 'Registered Email or Mobile'}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#1557B8]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 rounded-xl bg-[#F58232] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'hi' ? 'रिकवरी OTP भेजें' : 'Send Recovery OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmRecover} className="space-y-2.5">
                {sandboxResetOtp && (
                  <p className="text-xs font-mono bg-blue-50 text-[#1557B8] p-2 rounded-lg">
                    Sandbox Recovery OTP: {sandboxResetOtp}
                  </p>
                )}
                <input
                  type="text"
                  required
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="6-digit OTP"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={lang === 'hi' ? 'नया पासवर्ड' : 'New Password'}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 rounded-xl bg-[#1557B8] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'hi' ? 'पासवर्ड अपडेट करें' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
