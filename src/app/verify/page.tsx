'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, ShieldCheck, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

function VerifyForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Extract email from query parameter
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [code, setCode] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Resend cooldown timer states
  const [cooldown, setCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  // Handle countdown interval
  useEffect(() => {
    if (cooldown > 0) {
      timerRef.current = setTimeout(() => {
        setCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code) return;

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(data.message || 'Email verified successfully!');
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else {
        setError(data.error || 'Invalid verification code');
      }
    } catch (err) {
      setError('Connection error. Failed to reach verification server.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email || cooldown > 0 || resendLoading) return;

    setError(null);
    setSuccess(null);
    setResendLoading(true);

    try {
      const res = await fetch('/api/auth/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(data.message || 'A new verification code has been sent.');
        setCooldown(60); // 60s cooldown
      } else {
        if (res.status === 429) {
          // Sync cooldown from server error message if possible (extracting number)
          const seconds = parseInt(data.error?.match(/\d+/)?.[0] || '60', 10);
          setCooldown(seconds);
        }
        setError(data.error || 'Failed to resend code');
      }
    } catch (err) {
      setError('Failed to request code. Check connection.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    /* Verification Card */
    <div className="w-full max-w-sm p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
      
      {/* Header */}
      <div className="text-center mb-4">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 mb-1.5">
          <ShieldCheck className="h-4.5 w-4.5" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-[#0a3a2f]">Verify Email</h2>
        <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Please enter the 6-digit code sent to your email</p>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-2.5 p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2.5 p-3 mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 shrink-0 animate-bounce" />
          <p>{success}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        
        {/* Email (readonly if provided) */}
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">Email Address</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Mail className="h-4 w-4" />
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={!!emailParam}
              placeholder="name@example.com"
              className={`w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all ${
                emailParam ? 'opacity-70 bg-slate-50 cursor-not-allowed' : ''
              }`}
            />
          </div>
        </div>

        {/* Verification Code */}
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">6-Digit Verification Code</label>
          <input
            type="text"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="e.g. 123456"
            className="w-full px-4 py-2 text-center text-base font-bold tracking-[8px] rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || code.length !== 6}
          className="w-full flex items-center justify-center py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 transition-all duration-200 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            'Verify Account'
          )}
        </button>
      </form>

      {/* Resend option */}
      <div className="text-center mt-4 pt-3 border-t border-emerald-600/5 flex flex-col items-center justify-center gap-2">
        <p className="text-xs text-slate-500 font-semibold">
          Didn't receive the email?
        </p>
        <button
          onClick={handleResend}
          disabled={cooldown > 0 || resendLoading || !email}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
            cooldown > 0 
              ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed' 
              : 'bg-white hover:bg-emerald-55 border-emerald-600/20 text-emerald-800 cursor-pointer'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resendLoading ? 'animate-spin' : ''}`} />
          {cooldown > 0 ? `Resend Code (${cooldown}s)` : 'Resend Code'}
        </button>
      </div>

    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      {/* Visual background elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      <Suspense fallback={
        <div className="w-full max-w-sm p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent mx-auto mb-4" />
          <p className="text-xs text-slate-500 font-semibold">Loading Verification...</p>
        </div>
      }>
        <VerifyForm />
      </Suspense>
    </div>
  );
}
