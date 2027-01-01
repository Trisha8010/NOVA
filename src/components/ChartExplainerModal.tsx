'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, TrendingUp, TrendingDown, BarChart2, HelpCircle, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from '@/components/Toaster';

export interface ChartExplainerProps {
  symbol: string;
  shortName?: string;
  price?: number;
  change?: number;
  onClose: () => void;
}

export default function ChartExplainerModal({
  symbol,
  shortName = 'Asset Quote',
  price = 0,
  change = 0,
  onClose
}: ChartExplainerProps) {
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly'>('daily');
  const [points, setPoints] = useState<Array<{ timestamp: number; close: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [hoverPoint, setHoverPoint] = useState<{ close: number; date: string; index: number } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    if (modalRef.current) {
      modalRef.current.scrollTop = 0;
      modalRef.current.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [symbol, timeframe]);

  // AI Assessment State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    analystRating?: string;
    summary?: string;
    technicalDrivers?: string[];
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&period=${timeframe}`)
      .then(res => res.json())
      .then(data => {
        if (!cancelled) {
          setPoints(data.points || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPoints([]);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [symbol, timeframe]);

  const handleRunAiAssessment = async () => {
    setAiLoading(true);
    try {
      const res = await fetch(`/api/research?symbol=${encodeURIComponent(symbol)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI assessment failed');
      setAiResult(data);
      toast(`Live AI Technical Assessment generated for ${symbol}!`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'AI assessment unavailable');
    } finally {
      setAiLoading(false);
    }
  };

  const prices = points.map(p => p.close);
  const minPrice = prices.length > 0 ? Math.min(...prices) : price * 0.95;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : price * 1.05;
  const priceRange = maxPrice - minPrice || 1;
  const isPositive = change >= 0;

  // Generate SVG polyline path and area fill path
  const svgWidth = 600;
  const svgHeight = 130;
  const padding = 16;

  const getX = (index: number) => {
    if (points.length <= 1) return padding;
    return padding + (index / (points.length - 1)) * (svgWidth - padding * 2);
  };

  const getY = (val: number) => {
    return svgHeight - padding - ((val - minPrice) / priceRange) * (svgHeight - padding * 2);
  };

  const polylinePoints = points.map((p, i) => `${getX(i)},${getY(p.close)}`).join(' ');
  const areaPoints = points.length > 0
    ? `${padding},${svgHeight - padding} ${polylinePoints} ${svgWidth - padding},${svgHeight - padding}`
    : '';

  // Trend analysis calculations
  const startPrice = prices[0] || price;
  const endPrice = prices[prices.length - 1] || price;
  const periodDelta = endPrice - startPrice;
  const periodDeltaPercent = startPrice ? (periodDelta / startPrice) * 100 : 0;
  const isPeriodPositive = periodDeltaPercent >= 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border-2 border-indigo-300 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1c] p-5 sm:p-6 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto outline-none"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-indigo-100 dark:border-[var(--border-color)] pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${isPositive ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'}`}>
              <BarChart2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{symbol}</h2>
                <span className="text-xs text-slate-500 dark:text-gray-400 font-medium truncate max-w-[150px]">({shortName})</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">${price ? price.toFixed(2) : '-.--'}</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${isPositive ? 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40' : 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40'}`}>
                  {isPositive ? '+' : ''}{change.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex rounded-xl bg-slate-100 dark:bg-[#0f1b30] p-1 text-[11px] font-bold border border-slate-200 dark:border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => setTimeframe('daily')}
                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${timeframe === 'daily' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'}`}
              >
                Intraday / 30D
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('weekly')}
                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${timeframe === 'weekly' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'}`}
              >
                12-Week Swing
              </button>
            </div>

            <button
              type="button"
              aria-label="Close chart explainer"
              onClick={onClose}
              className="rounded-full border border-slate-200 dark:border-[var(--border-color)] p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#0b1220] transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* 1. Interactive High-Res Chart Canvas */}
        <div className="rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-slate-50 dark:bg-[#050b16] p-3.5 mb-4 shadow-inner relative overflow-hidden">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-gray-400 mb-1.5">
            <span>Chart Range: ${minPrice.toFixed(2)} — ${maxPrice.toFixed(2)}</span>
            <span className="text-[var(--brand)]">{hoverPoint ? `Hover Price: $${hoverPoint.close.toFixed(2)} (${hoverPoint.date})` : 'Hover graph points to inspect prices'}</span>
          </div>

          {loading ? (
            <div className="h-36 flex items-center justify-center text-xs font-bold text-slate-400 animate-pulse">
              Loading high-density price graph for {symbol}...
            </div>
          ) : points.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-xs font-bold text-slate-400">
              No historical trend points available for {symbol}.
            </div>
          ) : (
            <div className="relative">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-36 overflow-visible cursor-crosshair"
                onMouseLeave={() => setHoverPoint(null)}
              >
                <defs>
                  <linearGradient id="chartGradientGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="chartGradientRed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Resistance Line (Max) */}
                <line x1={padding} y1={getY(maxPrice)} x2={svgWidth - padding} y2={getY(maxPrice)} stroke="#64748b" strokeDasharray="3 3" strokeOpacity="0.4" />
                <text x={svgWidth - padding - 45} y={getY(maxPrice) - 3} fill="#64748b" fontSize="9" fontWeight="bold">Max ${maxPrice.toFixed(2)}</text>

                {/* Support Line (Min) */}
                <line x1={padding} y1={getY(minPrice)} x2={svgWidth - padding} y2={getY(minPrice)} stroke="#64748b" strokeDasharray="3 3" strokeOpacity="0.4" />
                <text x={svgWidth - padding - 45} y={getY(minPrice) + 10} fill="#64748b" fontSize="9" fontWeight="bold">Min ${minPrice.toFixed(2)}</text>

                {/* Area Fill under polyline */}
                {areaPoints && (
                  <polygon
                    points={areaPoints}
                    fill={isPeriodPositive ? 'url(#chartGradientGreen)' : 'url(#chartGradientRed)'}
                  />
                )}

                {/* Main Trend Line */}
                <polyline
                  points={polylinePoints}
                  fill="none"
                  stroke={isPeriodPositive ? '#10b981' : '#f43f5e'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive Points */}
                {points.map((p, idx) => {
                  const cx = getX(idx);
                  const cy = getY(p.close);
                  const isHovered = hoverPoint?.index === idx;
                  const dateStr = new Date(p.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  return (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 5 : 2.5}
                      className="transition-all duration-150 cursor-pointer"
                      fill={isPeriodPositive ? '#10b981' : '#f43f5e'}
                      stroke="#ffffff"
                      strokeWidth={isHovered ? 2 : 1}
                      onMouseEnter={() => setHoverPoint({ close: p.close, date: dateStr, index: idx })}
                    />
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* 2. Educational "What This Graph Represents" Explanation Box */}
        <div className="mb-6 rounded-2xl border border-indigo-200/80 dark:border-[var(--border-color)] bg-indigo-50/60 dark:bg-[#091324] p-4 text-xs shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-wider text-[var(--brand)] flex items-center gap-1.5 mb-1.5">
            <HelpCircle size={15} /> What This Graph Shows & Represents
          </span>
          <p className="text-slate-800 dark:text-gray-200 font-medium leading-relaxed">
            This graph tracks sequential price fluctuations for <b className="text-[var(--brand)]">{symbol}</b> over the selected <b>{timeframe === 'daily' ? '30-Day' : '12-Week'} interval</b>. 
            The vertical axis represents unit share price in USD ($), while the horizontal axis traces historical trading time. 
            The graph line connects closing prices to reveal price direction, trend momentum, and volatility boundaries.
          </p>
        </div>

        {/* 3. Technical Breakdown & Chart Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          <div className="rounded-xl border border-slate-200 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1a] p-3.5 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-gray-400 block mb-1">Graph Slope / Direction</span>
            <div className="flex items-center gap-1.5">
              {isPeriodPositive ? <TrendingUp size={16} className="text-emerald-500" /> : <TrendingDown size={16} className="text-rose-500" />}
              <span className={`text-sm font-extrabold ${isPeriodPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {isPeriodPositive ? 'Uptrend Momentum' : 'Downtrend Contraction'} ({periodDeltaPercent >= 0 ? '+' : ''}{periodDeltaPercent.toFixed(2)}%)
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1a] p-3.5 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-gray-400 block mb-1">Support (Period Min)</span>
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">${minPrice.toFixed(2)}</span>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1a] p-3.5 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-gray-400 block mb-1">Resistance (Period Max)</span>
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">${maxPrice.toFixed(2)}</span>
          </div>
        </div>

        {/* 4. Live AI Technical Assessment Panel */}
        {aiLoading && (
          <div className="mb-6 p-4 rounded-2xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/20 text-xs animate-pulse text-purple-700 dark:text-purple-300 font-bold flex items-center gap-2">
            <Loader2 size={16} className="animate-spin" /> Generating live AI Technical & Volume Assessment for {symbol}...
          </div>
        )}

        {aiResult && (
          <div className="mb-6 p-5 rounded-2xl border-2 border-purple-300 dark:border-purple-500/40 bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-[#110826] dark:via-[#091120] dark:to-[#0c182c] shadow-lg animate-fade-in">
            <div className="flex items-center justify-between border-b border-purple-100 dark:border-[var(--border-color)] pb-3 mb-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-purple-700 dark:text-purple-300">
                <Sparkles size={16} /> Live AI Technical Assessment for {symbol}
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-300 dark:bg-purple-500/20 dark:text-purple-300">
                {aiResult.analystRating || 'Outperform'}
              </span>
            </div>

            <p className="text-xs text-slate-800 dark:text-gray-200 font-medium leading-relaxed mb-3">
              {aiResult.summary}
            </p>

            {aiResult.technicalDrivers && aiResult.technicalDrivers.length > 0 && (
              <div>
                <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-gray-400 mb-1.5">
                  Key Technical & Volume Catalyst Signals
                </h5>
                <ul className="space-y-1.5 text-xs font-bold text-slate-700 dark:text-gray-300">
                  {aiResult.technicalDrivers.map((driver, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                      <span>{driver}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* 5. Footer Action Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-[var(--border-color)]">
          <button
            type="button"
            disabled={aiLoading}
            onClick={handleRunAiAssessment}
            className="rounded-xl border border-purple-300 dark:border-purple-500/40 bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 px-4 py-2 text-xs font-extrabold hover:bg-purple-600 hover:text-white dark:hover:bg-purple-500 transition cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {aiResult ? 'Re-Run AI Assessment' : 'Run AI Technical Assessment'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2 text-xs font-extrabold shadow-md hover:brightness-110 active:scale-95 transition cursor-pointer"
          >
            Close Graph Explainer
          </button>
        </div>
      </div>
    </div>
  );
}
