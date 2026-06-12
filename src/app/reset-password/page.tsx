'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, ShieldCheck, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Prefill email from query parameter
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Form validations
    if (!email || !code || !newPassword || !confirmPassword) {
      setError('All fields are required');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          code,
          newPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(data.message || 'Password reset successful!');
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else {
        setError(data.error || 'Failed to reset password. Please check the code.');
      }
    } catch (err) {
      setError('Connection error. Failed to reach reset password server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Form Card */
    <div className="w-full max-w-sm p-5 sm:p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
      
      {/* Header */}
      <div className="text-center mb-4">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 mb-1.5">
          <Lock className="h-4.5 w-4.5" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-[#0a3a2f]">Reset Password</h2>
        <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Enter your reset code and set a new password</p>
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
      <form onSubmit={handleSubmit} className="space-y-2.5">
        
        {/* Email */}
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
              className={`w-full pl-9 pr-4 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all ${
                emailParam ? 'opacity-70 bg-slate-50 cursor-not-allowed' : ''
              }`}
            />
          </div>
        </div>

        {/* Reset Code */}
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">6-Digit Reset Code</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <input
              type="text"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 123456"
              className="w-full pl-9 pr-4 py-1.5 text-xs font-bold tracking-[4px] rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* New Password */}
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">New Password <span className="normal-case text-[9px] font-medium text-slate-400 block sm:inline mt-0.5 sm:mt-0 sm:ml-1">(Min 6 chars)</span></label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-4 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">Confirm New Password</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-4 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 transition-all duration-200 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <span className="flex items-center gap-1">
              Reset Password <ArrowRight className="w-3.5 h-3.5" />
            </span>
          )}
        </button>
      </form>

      {/* Redirect toggle link */}
      <div className="text-center mt-4 pt-3 border-t border-emerald-600/5">
        <p className="text-xs text-slate-500 font-semibold">
          Remember your password?{' '}
          <Link href="/login" className="text-emerald-700 hover:underline font-bold">
            Log In
          </Link>
        </p>
      </div>

    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      {/* Visual background elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      <Suspense fallback={
        <div className="w-full max-w-sm p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent mx-auto mb-4" />
          <p className="text-xs text-slate-500 font-semibold">Loading Reset Password...</p>
        </div>
      }>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
