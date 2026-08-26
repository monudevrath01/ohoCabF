'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminLogin, verifyMFA, adminForgotPassword, adminResetPassword } from 'Api/Sign/page';

function OhoSignIn() {
  const router = useRouter();
  const [step, setStep] = useState<'credentials' | '2fa' | 'forgot' | 'reset'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [mfaToken, setMfaToken] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in both Username and Password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await adminLogin(email, password);
      const token = data?.accessToken || data?.token || data?.adminToken;
      if (token && data?.mfaRequired === false) {
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminEmail', email);
        router.push('/admin/default');
      } else {
        const mfa = data?.mfaToken || data?.token || data?.mfa_token;
        if (mfa) {
          setMfaToken(mfa);
        }
        setStep('2fa');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err?.response?.data?.message || err?.message || 'Login failed. Check credentials or backend API.');
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length < 6) {
      setError('Please enter your 6-digit MFA verification code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await verifyMFA(mfaToken, code);
      const token = data?.accessToken || data?.token || data?.adminToken;
      if (token) {
        localStorage.setItem('adminToken', token);
        if (email) {
          localStorage.setItem('adminEmail', email);
        }
      }
      router.push('/admin/default');
    } catch (err: any) {
      console.error('MFA error:', err);
      setError(err?.response?.data?.message || err?.message || 'MFA verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your Admin Email address.');
      return;
    }
    setError('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const res = await adminForgotPassword(email);
      setSuccessMessage(res.message || 'OTP reset code sent to your email.');
      setStep('reset');
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetCode || !newPassword) {
      setError('Please fill in both OTP Code and New Password.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New Password must be at least 8 characters long.');
      return;
    }
    setError('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const res = await adminResetPassword(email, resetCode, newPassword);
      setSuccessMessage(res.message || 'Password reset successfully! You can now log in.');
      setStep('credentials');
      setPassword('');
      setResetCode('');
      setNewPassword('');
    } catch (err: any) {
      console.error('Reset password error:', err);
      setError(err?.response?.data?.message || err?.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#040A06] font-sans antialiased selection:bg-[#1AC96D] selection:text-black">
      
      {/* Autofill CSS Fix for 100% visible typing */}
      <style jsx global>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
          -webkit-text-fill-color: #0f172a !important;
          -webkit-box-shadow: 0 0 0px 1000px #e2e8f0 inset !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      {/* Dynamic Background Lighting & OHO Fleet Theme */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Background Image Vignette */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25 filter blur-sm scale-105"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1508873696983-2df515122519?q=80&w=1600&auto=format&fit=crop')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#040A06] via-[#08170d]/90 to-[#040A06]" />

        {/* Ambient Glowing Orbs */}
        <div className="absolute top-1/4 left-1/6 h-[500px] w-[500px] rounded-full bg-[#1AC96D]/15 blur-[160px]" />
        <div className="absolute bottom-1/4 right-1/6 h-[500px] w-[500px] rounded-full bg-[#38bdf8]/15 blur-[160px]" />
      </div>

      {/* Main Wrapper */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-center p-4 md:p-8 lg:justify-between">
        
        {/* Left Side: Clean Login Card */}
        <div className="w-full max-w-[490px]">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-[#23452f] bg-[#0c1811]/90 p-8 md:p-11 shadow-[0_35px_100px_rgba(0,0,0,0.9)] backdrop-blur-2xl transition-all duration-300">
            
            {/* Header Title */}
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-light tracking-wide text-white">
                Login
              </h1>
            </div>

            {/* Success Notification */}
            {successMessage && (
              <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 p-4 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                <svg className="h-4 w-4 shrink-0 fill-emerald-400" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>{successMessage}</span>
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-red-500/20 border border-red-500/40 p-4 text-xs font-semibold text-red-200 backdrop-blur-md">
                <svg className="h-4 w-4 shrink-0 fill-red-400" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {step === 'credentials' ? (
              <form onSubmit={handleCredentialsSubmit} className="space-y-5">
                
                {/* Input 1: Username / Email */}
                <div className="group relative flex items-center overflow-hidden rounded-2xl border border-[#94a3b8] bg-[#e2e8f0] focus-within:border-[#38bdf8] focus-within:ring-4 focus-within:ring-[#38bdf8]/40 transition-all shadow-md">
                  {/* Cyan Square Icon Box */}
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#38bdf8] transition-colors group-focus-within:bg-[#0284c7]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="7" r="4" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Username / Email"
                    className="w-full bg-[#e2e8f0] px-4 py-3.5 text-base font-semibold text-slate-900 placeholder-slate-500 outline-none"
                    style={{ color: '#0f172a' }}
                    required
                  />
                </div>

                {/* Input 2: Password */}
                <div className="group relative flex items-center overflow-hidden rounded-2xl border border-[#94a3b8] bg-[#e2e8f0] focus-within:border-[#38bdf8] focus-within:ring-4 focus-within:ring-[#38bdf8]/40 transition-all shadow-md">
                  {/* Cyan Square Icon Box */}
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#38bdf8] transition-colors group-focus-within:bg-[#0284c7]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <rect x="5" y="11" width="14" height="10" rx="2" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
                      <path d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#e2e8f0] px-4 py-3.5 text-base font-semibold text-slate-900 placeholder-slate-500 outline-none"
                    style={{ color: '#0f172a' }}
                    required
                  />
                  {/* Eye Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="pr-4 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    {showPassword ? (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>

                {/* Options Row: Remember me + Need help? */}
                <div className="flex items-center justify-between pt-1 text-sm">
                  <label className="flex cursor-pointer items-center gap-2.5 text-gray-200 hover:text-white transition-colors select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4.5 w-4.5 rounded border-gray-400 bg-gray-100 accent-[#1AC96D] cursor-pointer"
                    />
                    <span className="font-normal text-[#e2e8f0]">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => { setStep('forgot'); setError(''); setSuccessMessage(''); }}
                    className="text-[#38bdf8] hover:text-[#7dd3fc] hover:underline transition-colors font-medium cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Main Vivid Green Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#1AC96D] to-[#10b981] py-3.5 text-lg font-bold text-black shadow-[0_12px_35px_rgba(26,201,109,0.45)] transition-all duration-200 hover:from-[#18b863] hover:to-[#059669] hover:shadow-[0_18px_45px_rgba(26,201,109,0.6)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="h-5 w-5 animate-spin text-black" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Verifying...
                    </span>
                  ) : (
                    'Login'
                  )}
                </button>
              </form>
            ) : step === '2fa' ? (
              <form onSubmit={handle2FASubmit} className="space-y-5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => { setStep('credentials'); setError(''); setSuccessMessage(''); }}
                    className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    ← Back to Login
                  </button>
                  <span className="text-xs font-bold text-[#1AC96D]">MFA STEP 2</span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-white">Two-Factor Auth</h2>
                  <p className="text-xs text-gray-300 mt-1">Enter 6-digit verification code from your authenticator app</p>
                </div>

                {/* MFA Code Input */}
                <div className="group relative flex items-center overflow-hidden rounded-2xl border border-[#94a3b8] bg-[#e2e8f0] focus-within:border-[#38bdf8] focus-within:ring-4 focus-within:ring-[#38bdf8]/40 transition-all shadow-md">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#38bdf8]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full bg-[#e2e8f0] px-4 py-3.5 text-center text-2xl font-bold tracking-[0.4em] text-slate-900 placeholder-slate-500 outline-none"
                    style={{ color: '#0f172a' }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#1AC96D] to-[#10b981] py-3.5 text-lg font-bold text-black shadow-[0_12px_35px_rgba(26,201,109,0.45)] transition-all duration-200 hover:from-[#18b863] hover:to-[#059669] hover:shadow-[0_18px_45px_rgba(26,201,109,0.6)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="h-5 w-5 animate-spin text-black" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Authenticating...
                    </span>
                  ) : (
                    'Verify & Sign In'
                  )}
                </button>
              </form>
            ) : step === 'forgot' ? (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => { setStep('credentials'); setError(''); setSuccessMessage(''); }}
                    className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    ← Back to Login
                  </button>
                  <span className="text-xs font-bold text-[#38bdf8]">FORGOT PASSWORD</span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-white">Reset Admin Password</h2>
                  <p className="text-xs text-gray-300 mt-1">Enter registered admin email to receive a 6-digit OTP code</p>
                </div>

                <div className="group relative flex items-center overflow-hidden rounded-2xl border border-[#94a3b8] bg-[#e2e8f0] focus-within:border-[#38bdf8] focus-within:ring-4 focus-within:ring-[#38bdf8]/40 transition-all shadow-md">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#38bdf8]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M22 6L12 13L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@ohocabs.in"
                    className="w-full bg-[#e2e8f0] px-4 py-3.5 text-base font-semibold text-slate-900 placeholder-slate-500 outline-none"
                    style={{ color: '#0f172a' }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#38bdf8] to-[#0284c7] py-3.5 text-lg font-bold text-white shadow-[0_12px_35px_rgba(56,189,248,0.35)] transition-all duration-200 hover:from-[#0284c7] hover:to-[#0369a1] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Sending Code...' : 'Send OTP Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => { setStep('forgot'); setError(''); setSuccessMessage(''); }}
                    className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    ← Back
                  </button>
                  <span className="text-xs font-bold text-[#1AC96D]">NEW PASSWORD</span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-white">Enter OTP & New Password</h2>
                  <p className="text-xs text-gray-300 mt-1">Check email for 6-digit code and set new admin password</p>
                </div>

                {/* Reset OTP Code Input */}
                <div className="group relative flex items-center overflow-hidden rounded-2xl border border-[#94a3b8] bg-[#e2e8f0] focus-within:border-[#38bdf8] focus-within:ring-4 focus-within:ring-[#38bdf8]/40 transition-all shadow-md">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#38bdf8]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-Digit OTP"
                    className="w-full bg-[#e2e8f0] px-4 py-3.5 text-center text-xl font-bold tracking-[0.3em] text-slate-900 placeholder-slate-500 outline-none"
                    style={{ color: '#0f172a' }}
                    required
                  />
                </div>

                {/* New Password Input */}
                <div className="group relative flex items-center overflow-hidden rounded-2xl border border-[#94a3b8] bg-[#e2e8f0] focus-within:border-[#1AC96D] focus-within:ring-4 focus-within:ring-[#1AC96D]/40 transition-all shadow-md">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#1AC96D]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <rect x="5" y="11" width="14" height="10" rx="2" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
                      <path d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password (min 8 chars)"
                    className="w-full bg-[#e2e8f0] px-4 py-3.5 text-base font-semibold text-slate-900 placeholder-slate-500 outline-none"
                    style={{ color: '#0f172a' }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#1AC96D] to-[#10b981] py-3.5 text-lg font-bold text-black shadow-[0_12px_35px_rgba(26,201,109,0.45)] transition-all duration-200 hover:from-[#18b863] hover:to-[#059669] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Updating Password...' : 'Reset & Save Password'}
                </button>
              </form>
            )}

          </div>
        </div>

        {/* Right Showcase Panel (Desktop View: OHO Cab Only) */}
        <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center pl-12">
          <div className="relative w-full max-w-lg">
            {/* OHO Cab Vector Illustration */}
            <div className="relative z-10 transition-transform duration-700 hover:scale-[1.04]">
              <img
                src="/img/auth/oho-cab.svg"
                alt="OHO Cab Fleet"
                className="w-full h-auto drop-shadow-[0_25px_60px_rgba(26,201,109,0.35)]"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default OhoSignIn;
