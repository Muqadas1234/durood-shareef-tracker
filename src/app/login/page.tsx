'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const GoogleIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
  </svg>
);

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();

  // Credentials form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
      router.refresh();
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      setSuccess('Logged in successfully!');
      router.push('/dashboard');
    } else {
      setError(result.error || 'Invalid email or password');
      if (result.requiresVerification) {
        // Redirect to verify email page
        setTimeout(() => {
          router.push(`/verify?email=${encodeURIComponent(email)}`);
        }, 1500);
      }
      setLoading(false);
    }
  };

  const handleGoogleCredentialResponse = async (response: any) => {
    setGoogleLoading(true);
    setError(null);
    setSuccess(null);

    const result = await login('', undefined, true, undefined, response.credential);

    if (result.success) {
      setSuccess('Google OAuth Login successful!');
      setGoogleLoading(false);
      router.push('/dashboard');
      router.refresh();
    } else {
      setError(result.error || 'Failed to authenticate via Google OAuth');
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const google = (window as any).google;
      if (google) {
        google.accounts.id.initialize({
          client_id: '156389507532-7341fmipf79ohvrrp72hngmamgbf8uiv.apps.googleusercontent.com',
          callback: handleGoogleCredentialResponse,
        });
        google.accounts.id.renderButton(
          document.getElementById('google-signin-btn'),
          { 
            theme: 'outline', 
            size: 'large', 
            width: 336, 
            text: 'continue_with',
            shape: 'rectangular'
          }
        );
      }
    };
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      
      {/* Visual background elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      {/* Login Container Card */}
      <div className="w-full max-w-sm p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
        
        {/* Title */}
        <div className="text-center mb-4">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 mb-1.5">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#0a3a2f]">Welcome Back</h2>
          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Log in to check and submit Durood recitations</p>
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

        {/* Credentials Form */}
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
                placeholder="name@example.com"
                className="w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider">Password</label>
              <Link href="/forgot-password" className="text-[10px] font-bold text-emerald-700 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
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
              'Log In'
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-emerald-600/5"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase">
            <span className="bg-[#fdfaf4] px-2 text-[10px] font-bold text-slate-400 tracking-wider">Or continue with</span>
          </div>
        </div>

        {/* Google OAuth trigger */}
        <div className="w-full flex flex-col items-center">
          {googleLoading && (
            <div className="flex items-center justify-center py-2 mb-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
            </div>
          )}
          <div id="google-signin-btn" className={googleLoading ? 'hidden' : 'w-full flex justify-center'} />
        </div>

        {/* Redirect toggle link */}
        <div className="text-center mt-4 pt-3 border-t border-emerald-600/5">
          <p className="text-xs text-slate-500 font-semibold">
            Don't have an account?{' '}
            <Link href="/signup" className="text-emerald-700 hover:underline font-bold">
              Sign Up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
