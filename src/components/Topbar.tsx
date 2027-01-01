'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Search, HelpCircle, LogOut, ShieldCheck, Sun, Moon, X, Sparkles, BarChart2, Globe } from 'lucide-react';
import { useTheme } from 'next-themes';
import { openAuth } from '@/components/AuthModal';
import { toast } from '@/components/Toaster';

type AuthUser = { username: string; email: string };

export default function Topbar() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    void checkAuth();
    window.addEventListener('nova-auth-state', checkAuth);
    return () => window.removeEventListener('nova-auth-state', checkAuth);
  }, []);

  const logout = async () => {
    try {
      await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) });
    } catch {
      // ignore
    }
    setUser(null);
    toast('Logged out successfully.');
    window.dispatchEvent(new Event('nova-auth-state'));
  };

  const isDark = theme === 'dark';

  return (
    <>
      <header className="h-14 w-full border-b border-indigo-200/80 dark:border-[var(--border-color)] flex items-center justify-between px-6 sticky top-0 z-40 bg-gradient-to-r from-white via-indigo-50/40 to-blue-50/40 dark:bg-[#070e1c] dark:from-[#070e1c] dark:via-[#070e1c] dark:to-[#070e1c] backdrop-blur-md transition-colors duration-300">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-300 dark:text-emerald-400 dark:bg-emerald-500/15 dark:border-emerald-500/30 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <ShieldCheck size={12} /> Real-Time Feed Active
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Quick Ticker Search Input */}
          <div className="relative group">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors" />
            <input 
              type="text"
              placeholder="Quick search ticker..."
              className="bg-[var(--panel-bg)] border border-[var(--border-color)] text-xs font-semibold rounded-xl py-2 pl-9 pr-4 w-56 text-[var(--foreground)] focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all placeholder:text-gray-400 shadow-inner"
            />
          </div>

          {/* Theme Toggle Button (Light / Dark Switch) */}
          {mounted && (
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
              className="flex items-center gap-2 p-2 text-xs font-extrabold rounded-xl border border-[var(--border-color)] bg-[var(--panel-bg)] text-[var(--foreground)] hover:border-cyan-400 hover:bg-[var(--panel-hover)] transition-all shadow-sm group cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun size={16} className="text-amber-400 transition-transform group-hover:rotate-45" />
                  <span className="hidden sm:inline text-[11px] text-amber-300">Light</span>
                </>
              ) : (
                <>
                  <Moon size={16} className="text-cyan-600 transition-transform group-hover:-rotate-12" />
                  <span className="hidden sm:inline text-[11px] text-cyan-600">Dark</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={() => setShowHelpModal(true)}
            title="Help & System Info — Click for Guide"
            className="p-2 text-slate-500 dark:text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition rounded-xl hover:bg-slate-100 dark:hover:bg-[var(--panel-hover)] cursor-pointer"
          >
            <HelpCircle size={18} />
          </button>

          <div className="flex items-center gap-3 border-l border-[var(--border-color)] pl-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-emerald-500/10 dark:bg-cyan-500/10 border border-emerald-500/30 dark:border-cyan-500/30 px-3 py-1.5 rounded-xl shadow-sm">
                  <div className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-[var(--brand)] to-cyan-400 text-xs font-black text-white uppercase shadow-md shrink-0">
                    {user.username ? user.username.charAt(0) : 'U'}
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#070e1c]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 leading-none">Logged In</span>
                    <span className="max-w-[120px] truncate text-xs font-black text-slate-900 dark:text-cyan-200 leading-tight" title={user.email}>
                      {user.username}
                    </span>
                  </div>
                </div>

                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 px-3 py-1.5 text-xs font-extrabold hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white transition-all shadow-sm cursor-pointer"
                  title="Log out of your account"
                >
                  <LogOut size={14} />
                  <span>Log Out</span>
                </button>
              </div>
            ) : authLoading ? (
              <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-xl" />
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={() => openAuth('login')} className="text-xs font-extrabold text-slate-600 dark:text-gray-300 hover:text-[var(--brand)] transition px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#0c1628] cursor-pointer">
                  Log In
                </button>
                <button onClick={() => openAuth('signup')} className="rounded-xl bg-gradient-to-r from-[var(--brand)] to-cyan-400 px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[var(--brand-glow)] transition-transform hover:scale-105 active:scale-95 cursor-pointer">
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Help & System Info Modal */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border-2 border-indigo-300 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1c] p-6 sm:p-7 shadow-2xl relative overflow-hidden max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-indigo-100 dark:border-[var(--border-color)] pb-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[var(--brand)] to-cyan-400 text-white shadow-md">
                  <HelpCircle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Help & Terminal Quick Guide</h3>
                  <p className="text-xs text-slate-500 dark:text-gray-400">Everything you need to navigate NOVA Terminal</p>
                </div>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="rounded-full border border-slate-200 dark:border-[var(--border-color)] p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#0b1220] transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-[#091324] border border-indigo-200 dark:border-[var(--border-color)]">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                  <Sparkles size={16} className="text-[var(--brand)]" /> Time-Machine Baseline Checkpoints
                </h4>
                <p className="text-slate-600 dark:text-gray-300 leading-relaxed font-medium">
                  NOVA Terminal compares live quotes against your <b>last visit checkpoint</b> or <b>24-hour baseline</b> instead of noisy intraday fluctuations. Click "Acknowledge Checkpoint" to lock in current market prices as your new baseline.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-[#051814] border border-emerald-200 dark:border-emerald-500/30">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                  <BarChart2 size={16} className="text-emerald-500" /> Interactive Graph Explainer & AI Assessment
                </h4>
                <p className="text-slate-600 dark:text-gray-300 leading-relaxed font-medium">
                  Clicking any ticker's sparkline chart opens an in-depth trend breakdown complete with support/resistance levels and live AI Technical Analysis generated on demand.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-[#091830] border border-blue-200 dark:border-blue-500/30">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                  <Globe size={16} className="text-cyan-400" /> Global Market Exposure Map
                </h4>
                <p className="text-slate-600 dark:text-gray-300 leading-relaxed font-medium">
                  Located on the Home view, click any regional financial hub card (North America, Europe, Asia-Pacific, Emerging Markets, Digital Assets) to inspect key drivers, sector density, and anchor stocks.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-[#140a26] border border-purple-200 dark:border-purple-500/30">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-purple-400" /> Account & Watchlist Persistence
                </h4>
                <p className="text-slate-600 dark:text-gray-300 leading-relaxed font-medium">
                  Log in to save multiple custom watchlists securely. When you log out, your private watchlist is safely stored in the database.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[var(--border-color)] flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="rounded-xl bg-[var(--brand)] text-white px-5 py-2 text-xs font-bold shadow-md hover:brightness-110 transition cursor-pointer"
              >
                Got It, Thanks!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
