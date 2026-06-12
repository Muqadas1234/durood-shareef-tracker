'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, HelpCircle, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(data.message || 'Password reset email sent.');
        // Redirect to password reset code entry page
        setTimeout(() => {
          router.push(`/reset-password?email=${encodeURIComponent(email)}`);
        }, 1500);
      } else {
        setError(data.error || 'Failed to request password reset');
      }
    } catch (err) {
      setError('Connection error. Failed to reach auth server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      
      {/* Visual background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      {/* Card Container */}
      <div className="w-full max-w-sm p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
        
        {/* Header */}
        <div className="text-center mb-4">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 mb-1.5">
            <HelpCircle className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#0a3a2f]">Forgot Password</h2>
          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">We will send a 6-digit code to reset your password</p>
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
                placeholder="name@example.com"
                className="w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !email}
            className="w-full flex items-center justify-center py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <span className="flex items-center gap-1">
                Send Reset Code <ArrowRight className="w-3.5 h-3.5" />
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
    </div>
  );
}
