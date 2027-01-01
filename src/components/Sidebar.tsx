'use client';

import React, { useEffect, useState } from 'react';
import { Home, BrainCircuit, LayoutDashboard, TrendingUp, ShieldCheck } from 'lucide-react';
import { openAuth } from '@/components/AuthModal';

type AuthUser = { username: string; email: string };

export default function Sidebar() {
  const [activeView, setActiveView] = useState('watchlist');
  const [user, setUser] = useState<AuthUser | null>(null);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    void checkAuth();
    window.addEventListener('nova-auth-state', checkAuth);

    const handleNavigation = (event: Event) => {
      const view = (event as CustomEvent<string>).detail;
      if (['market-movers', 'stock-picker', 'smart-signals', 'smart-money'].includes(view)) {
        setActiveView('market-intelligence');
      } else {
        setActiveView(view);
      }
    };

    const readHash = () => {
      if (window.location.hash) {
        const h = window.location.hash.slice(1);
        if (['market-movers', 'stock-picker', 'smart-signals', 'smart-money'].includes(h)) {
          setActiveView('market-intelligence');
        } else {
          setActiveView(h);
        }
      }
    };

    readHash();
    window.addEventListener('hashchange', readHash);
    window.addEventListener('nova-navigation', handleNavigation);
    return () => {
      window.removeEventListener('hashchange', readHash);
      window.removeEventListener('nova-navigation', handleNavigation);
      window.removeEventListener('nova-auth-state', checkAuth);
    };
  }, []);

  return (
    <aside className="w-[220px] h-screen bg-slate-50/80 dark:bg-[var(--sidebar-bg)] border-r border-indigo-200/80 dark:border-[var(--border-color)] flex flex-col pt-5 pb-5 sticky top-0 overflow-hidden z-50 transition-colors duration-300">
      <div className="px-5 mb-7 flex items-center gap-3 group cursor-pointer" onClick={() => window.location.assign('/#home')}>
        <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-[var(--brand)] to-cyan-400 font-black text-white shadow-md transition-transform group-hover:scale-105">
          <TrendingUp size={18} className="relative z-10 text-white" />
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="absolute inset-1 rounded-full border border-white/40" />
        </div>
        <div>
          <span className="block text-[15px] font-bold tracking-[0.16em] text-slate-900 dark:text-white">NOVA</span>
          <span className="block text-[9px] uppercase font-bold tracking-widest text-slate-500 dark:text-gray-500">Market terminal</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 custom-scrollbar space-y-6">
        <div>
          <ul className="space-y-1">
            <NavItem icon={<Home size={18} />} label="Home" view="home" active={activeView === 'home'} />
          </ul>
        </div>

        <div>
          <div className="text-[9px] uppercase font-bold text-slate-500 dark:text-gray-500/80 tracking-[0.18em] pl-3 mb-2">Dashboard</div>
          <ul className="space-y-1">
            <NavItem icon={<LayoutDashboard size={18} />} label="Watchlist" view="watchlist" active={activeView === 'watchlist'} />
          </ul>
        </div>

        <div>
          <div className="text-[9px] uppercase font-bold text-slate-500 dark:text-gray-500/80 tracking-[0.18em] pl-3 mb-2">Tools</div>
          <ul className="space-y-1">
            <NavItem
              icon={<BrainCircuit size={18} />}
              label="Market Intelligence"
              view="market-intelligence"
              active={activeView === 'market-intelligence' || ['market-movers', 'stock-picker', 'smart-signals', 'smart-money'].includes(activeView)}
              badge="PRO"
            />
          </ul>
        </div>
      </div>

      <div className="px-3 mt-auto pt-5 flex flex-col gap-2 border-t border-slate-200/60 dark:border-white/5">
        {user ? (
          <div className="rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 p-2.5 text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-1">
              <ShieldCheck size={12} /> Active Session
            </span>
            <span className="block text-xs font-black text-slate-900 dark:text-white truncate mt-0.5" title={user.email}>
              {user.username}
            </span>
          </div>
        ) : (
          <>
            <button onClick={() => openAuth('signup')} className="w-full py-2.5 rounded-xl bg-[var(--brand)] text-white hover:brightness-110 transition-all text-xs font-bold shadow-md shadow-blue-500/20 cursor-pointer">
              Sign Up
            </button>
            <button onClick={() => openAuth('login')} className="w-full py-2.5 rounded-xl bg-white dark:bg-transparent border border-indigo-200 dark:border-[var(--border-color)] text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-[var(--panel-hover)] transition-colors text-xs font-bold shadow-sm cursor-pointer">
              Log In
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

function NavItem({ icon, label, view, active, badge }: { icon: React.ReactNode; label: string; view?: string; active?: boolean; badge?: string }) {
  return (
    <li>
      <button
        onClick={() => {
          if (view) window.location.assign(`/#${view}`);
        }}
        className={`group w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 overflow-hidden relative ${
          active
            ? 'bg-gradient-to-r from-blue-100 to-indigo-100 border border-blue-300 text-blue-900 font-extrabold dark:from-[#1d355a] dark:to-[#122340] dark:text-white dark:border-blue-500/40 shadow-sm'
            : 'text-slate-600 dark:text-gray-400 hover:bg-slate-200/60 dark:hover:bg-[var(--panel-hover)] hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        {active && <div className="absolute inset-0 bg-gradient-to-r from-[var(--brand)]/15 to-transparent opacity-60 pointer-events-none" />}
        <div className="flex items-center gap-3 relative z-10">
          <span className={`${active ? 'text-blue-700 dark:text-white' : 'text-slate-400 dark:text-gray-400 group-hover:text-[var(--brand)] transition-colors'}`}>{icon}</span>
          <span className="text-[13px] font-bold">{label}</span>
        </div>
        {badge && (
          <span className="text-[9px] font-black bg-gradient-to-r from-[var(--brand)] to-cyan-400 text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider relative z-10 shadow-sm">
            {badge}
          </span>
        )}
      </button>
    </li>
  );
}
