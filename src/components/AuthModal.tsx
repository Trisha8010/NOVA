'use client';

import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, LockKeyhole, Mail, UserRound, X, TrendingUp } from 'lucide-react';
import { toast } from '@/components/Toaster';

type AuthMode = 'login' | 'signup';

type AuthEvent = CustomEvent<AuthMode | undefined>;

const openAuth = (mode: AuthMode) => window.dispatchEvent(new CustomEvent('nova-auth', { detail: mode }));

export default function AuthModal() {
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const authEvent = event as AuthEvent;
      setMode(authEvent.detail || 'login');
      setError('');
      setNotice('');
    };
    window.addEventListener('nova-auth', handleOpen);
    return () => window.removeEventListener('nova-auth', handleOpen);
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
    setPassword('');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!mode) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const action = mode === 'signup' ? 'signup' : 'login';
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, name, email, password })
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Something went wrong.');
        return;
      }
      if (mode === 'login') {
        toast(`Welcome back, ${data.user.username}.`);
        window.dispatchEvent(new CustomEvent('nova-auth-state'));
        setMode(null);
      } else {
        setNotice(data.message);
        setMode('login');
      }
    } catch {
      setError('The authentication service is unavailable. Try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!mode) return null;

  const isSignup = mode === 'signup';
  const title = isSignup ? 'Create your Nova account' : 'Welcome back';
  const subtitle = isSignup ? 'Track the market with a private watchlist.' : 'Sign in to continue to your watchlist.';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 px-4 py-8 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div className="glass-panel relative w-full max-w-md rounded-2xl p-7 shadow-2xl">
        <button onClick={() => setMode(null)} className="absolute right-5 top-5 rounded-md p-1.5 text-gray-400 transition hover:bg-[var(--panel-hover)] hover:text-[var(--foreground)]" aria-label="Close authentication dialog">
          <X size={18} />
        </button>
        <div className="mb-7 flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--brand)] to-cyan-400 text-lg font-black text-white shadow-[0_0_22px_var(--brand-glow)]">
            <TrendingUp size={22} className="relative z-10 text-white" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_8px_white]" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-[0.18em] text-[var(--brand)]">NOVA</p>
            <p className="text-xs text-gray-500">Smart market watchlist</p>
          </div>
        </div>
        <h2 id="auth-title" className="text-2xl font-bold text-[var(--foreground)]">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {isSignup && <Field icon={<UserRound size={16} />} label="Name" value={name} onChange={setName} placeholder="Your name" />}
          <Field icon={<Mail size={16} />} label="Email" value={email} onChange={setEmail} placeholder="you@example.com" type="email" />
          <Field icon={<LockKeyhole size={16} />} label="Password" value={password} onChange={setPassword} placeholder="At least 8 characters" type="password" minLength={8} />
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white shadow-[0_0_18px_var(--brand-glow)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">
            {isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>

        {error && <p className="mt-4 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-3 text-sm text-[var(--danger)]">{error}</p>}
        {notice && <p className="mt-4 flex gap-2 rounded-lg border border-[var(--success)]/30 bg-[var(--success)]/10 p-3 text-sm text-[var(--success)]"><CheckCircle2 size={17} className="mt-0.5 shrink-0" />{notice}</p>}
        <div className="mt-6 flex items-center justify-between text-xs text-gray-500">
          {mode === 'signup' && <button onClick={() => switchMode('login')} className="font-semibold text-[var(--brand)] hover:underline">Back to login</button>}
          {mode === 'login' && <button onClick={() => switchMode('signup')} className="font-semibold text-[var(--foreground)] hover:text-[var(--brand)]">Create account</button>}
        </div>
      </div>
    </div>
  );
}

function Field({ icon, label, value, onChange, placeholder, type = 'text', minLength }: { icon: React.ReactNode; label: string; value: string; onChange: (value: string) => void; placeholder: string; type?: string; minLength?: number }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
      <span className="relative block">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">{icon}</span>
        <input required type={type} minLength={minLength} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--background)] py-3 pl-10 pr-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-gray-500 focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand-glow)]" />
      </span>
    </label>
  );
}

export { openAuth };
