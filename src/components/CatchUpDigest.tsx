'use client';

import React, { useState } from 'react';
import { Activity, CheckCircle2, TrendingUp, TrendingDown, Flame, Award, Clock, ShieldCheck, Zap } from 'lucide-react';
import { toast } from '@/components/Toaster';

export interface MeaningfulChange {
  symbol: string;
  name: string;
  type: 'price_surge' | 'price_drop' | '52w_high' | '52w_low' | 'volume_surge' | 'rating_upgrade' | 'rating_downgrade';
  headline: string;
  detail: string;
  catalystReason?: string;
  driverTag?: string;
  price: number;
  deltaPrice: number;
  deltaPercent: number;
  isPositive: boolean;
}

interface CatchUpDigestProps {
  lastCheckedTime?: string;
  summaryMessage: string;
  changes: MeaningfulChange[];
  onAcknowledgeAll: () => Promise<void>;
}

export default function CatchUpDigest({ lastCheckedTime, summaryMessage, changes, onAcknowledgeAll }: CatchUpDigestProps) {
  const [acknowledging, setAcknowledging] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || changes.length === 0) {
    return (
      <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-gradient-to-r dark:from-[#0b1426] dark:via-[#0d1b36] dark:to-[#0b1426] p-4 text-xs shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck size={18} />
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white text-sm">Watchlist Up to Date</p>
            <p className="text-slate-600 dark:text-gray-300 text-xs">All recent price changes, alerts, and volume signals have been acknowledged.</p>
          </div>
        </div>
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
          <CheckCircle2 size={13} /> Baseline Active
        </span>
      </div>
    );
  }

  const handleAcknowledge = async () => {
    setAcknowledging(true);
    try {
      await onAcknowledgeAll();
      toast('All changes acknowledged. Baseline price updated!');
      setDismissed(true);
    } catch {
      toast('Failed to acknowledge changes.');
    } finally {
      setAcknowledging(false);
    }
  };

  const displayItems = changes.slice(0, 4);

  return (
    <div className="mb-6 overflow-hidden rounded-2xl border-2 border-indigo-300/90 dark:border-[var(--brand)]/50 bg-gradient-to-br from-indigo-50 via-blue-50/90 to-purple-50 dark:from-[#0c182e] dark:via-[#0f2244] dark:to-[#0a1324] p-6 shadow-md dark:shadow-2xl relative group">
      <div className="absolute top-0 right-0 h-48 w-48 bg-blue-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />

      {/* Header Banner */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-indigo-200/80 dark:border-white/15 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-[var(--brand)] to-cyan-400 text-white shadow-md">
            <Activity size={22} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-wide">Since You Were Gone</h2>
              <span className="rounded-full bg-blue-500/15 dark:bg-[var(--brand)]/20 px-3 py-0.5 text-xs font-black uppercase tracking-wider text-blue-700 dark:text-cyan-300 border border-blue-300 dark:border-[var(--brand)]/40 shadow-sm">
                {changes.length} Action Item{changes.length > 1 ? 's' : ''}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-gray-300 font-medium mt-0.5 flex items-center gap-1.5">
              <Clock size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>{lastCheckedTime ? `Baseline checkpoint: ${lastCheckedTime}` : 'Comparing live quotes against your last visit baseline'}</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleAcknowledge}
          disabled={acknowledging}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--brand)] to-blue-600 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
        >
          <CheckCircle2 size={16} />
          {acknowledging ? 'Resetting Baselines...' : 'Acknowledge All & Reset Baseline'}
        </button>
      </div>

      {/* Summary Bullet */}
      <div className="mt-4 rounded-xl bg-white dark:bg-[#08101d] border border-slate-200 dark:border-white/10 p-3 flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-gray-100 shadow-sm">
        <Zap size={16} className="text-amber-500 dark:text-amber-400 shrink-0" />
        <span className="leading-snug">{summaryMessage}</span>
      </div>

      {/* Grid of Key Change Cards */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {displayItems.map((item) => {
          let cardBorder = 'border-amber-300 bg-amber-50/80 dark:border-amber-500/50 dark:bg-gradient-to-b dark:from-[#1c1608] dark:to-[#120e05]';
          let headerText = 'text-amber-900 dark:text-amber-300';
          let badgeBg = 'bg-amber-200/80 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40';
          let icon = <Flame size={15} />;
          let badgeLabel = item.driverTag || 'Volume Spike';
          let catalystBox = 'bg-white text-amber-950 border-amber-200 dark:bg-[#261d0b] dark:border-amber-500/40 dark:text-amber-100';

          if (item.type === 'price_surge') {
            cardBorder = 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-500/50 dark:bg-gradient-to-b dark:from-[#082216] dark:to-[#04140c]';
            headerText = 'text-emerald-900 dark:text-emerald-300';
            badgeBg = 'bg-emerald-200/80 text-emerald-900 border-emerald-300 dark:bg-emerald-500/25 dark:text-emerald-200 dark:border-emerald-500/40';
            icon = <TrendingUp size={15} />;
            badgeLabel = `+${item.deltaPercent.toFixed(1)}%`;
            catalystBox = 'bg-white text-emerald-950 border-emerald-200 dark:bg-[#0a2e1d] dark:border-emerald-500/40 dark:text-emerald-100';
          } else if (item.type === 'price_drop') {
            cardBorder = 'border-rose-300 bg-rose-50/80 dark:border-rose-500/50 dark:bg-gradient-to-b dark:from-[#240a12] dark:to-[#140409]';
            headerText = 'text-rose-900 dark:text-rose-300';
            badgeBg = 'bg-rose-200/80 text-rose-900 border-rose-300 dark:bg-rose-500/25 dark:text-rose-200 dark:border-rose-500/40';
            icon = <TrendingDown size={15} />;
            badgeLabel = `${item.deltaPercent.toFixed(1)}%`;
            catalystBox = 'bg-white text-rose-950 border-rose-200 dark:bg-[#330f19] dark:border-rose-500/40 dark:text-rose-100';
          } else if (item.type === '52w_high') {
            cardBorder = 'border-cyan-300 bg-cyan-50/80 dark:border-cyan-500/50 dark:bg-gradient-to-b dark:from-[#091e30] dark:to-[#040e17]';
            headerText = 'text-cyan-900 dark:text-cyan-300';
            badgeBg = 'bg-cyan-200/80 text-cyan-900 border-cyan-300 dark:bg-cyan-500/25 dark:text-cyan-200 dark:border-cyan-500/40';
            icon = <Award size={15} />;
            badgeLabel = '52W High Breakout';
            catalystBox = 'bg-white text-cyan-950 border-cyan-200 dark:bg-[#0d2a42] dark:border-cyan-500/40 dark:text-cyan-100';
          }

          return (
            <div
              key={item.symbol + '-' + item.type}
              className={`rounded-2xl border p-4 flex flex-col justify-between shadow-sm dark:shadow-xl transition-all hover:scale-[1.02] ${cardBorder}`}
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2.5">
                  <span className={`font-extrabold text-base flex items-center gap-1.5 ${headerText}`}>
                    {icon} {item.symbol}
                  </span>
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${badgeBg}`}>
                    {badgeLabel}
                  </span>
                </div>

                <p className="text-xs font-extrabold text-slate-900 dark:text-white mt-2.5 leading-snug">{item.headline}</p>

                {item.catalystReason && (
                  <div className={`mt-2.5 p-2.5 rounded-xl border text-xs font-semibold leading-relaxed shadow-sm ${catalystBox}`}>
                    <p className="flex items-start gap-1">
                      <span className="shrink-0">💡</span>
                      <span>
                        <strong className="text-slate-900 dark:text-white underline decoration-cyan-400/50">Why it moved:</strong> {item.catalystReason}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3.5 text-xs text-slate-800 dark:text-gray-200 flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-2.5 font-mono font-bold">
                <span>Now: ${item.price.toFixed(2)}</span>
                <span className={item.deltaPrice >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {item.deltaPrice >= 0 ? '+' : ''}${item.deltaPrice.toFixed(2)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
