'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Lock, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  
  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    // Validate password complexity
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^a-zA-Z\d]/.test(password);

    if (password.length < 6 || !hasLetter || !hasNumber || !hasSymbol) {
      setError('Password must be at least 6 characters and contain letters, numbers, and symbols.');
      setLoading(false);
      return;
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(data.message || 'Signup successful!');
        // Redirect to email verification page
        setTimeout(() => {
          router.push(`/verify?email=${encodeURIComponent(email)}`);
        }, 1500);
      } else {
        setError(data.error || 'Failed to sign up. Please verify input fields.');
      }
    } catch (err) {
      setError('Connection error. Failed to reach signup server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      
      {/* Visual background elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      {/* Signup Container Card */}
      <div className="w-full max-w-sm p-5 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
        
        {/* Title */}
        <div className="text-center mb-3.5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 mb-1">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#0a3a2f]">Create Account</h2>
          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Join the global community of Durood reciters</p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="flex items-center gap-2.5 p-2.5 mb-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2.5 p-2.5 mb-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <CheckCircle className="w-4 h-4 shrink-0 animate-bounce" />
            <p>{success}</p>
          </div>
        )}

        {/* Form fields */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          
          {/* Full Name */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Shahbaz Khan"
                className="w-full pl-9 pr-4 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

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
                placeholder="e.g. name@example.com"
                className="w-full pl-9 pr-4 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">Password <span className="normal-case text-[9px] font-medium text-slate-400 block sm:inline mt-0.5 sm:mt-0 sm:ml-1">(Min 6 chars + symbol)</span></label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="e.g. Pass@123"
                className="w-full pl-9 pr-4 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1 tracking-wider">Confirm Password</label>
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
              'Sign Up'
            )}
          </button>
        </form>

        {/* Redirect toggle link */}
        <div className="text-center mt-4 pt-3 border-t border-emerald-600/5">
          <p className="text-xs text-slate-500 font-semibold">
            Already have an account?{' '}
            <Link href="/login" className="text-emerald-700 hover:underline font-bold">
              Log In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
