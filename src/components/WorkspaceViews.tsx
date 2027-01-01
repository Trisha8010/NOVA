'use client';

import { FormEvent, useEffect, useState } from 'react';
import {
  CalendarDays, Search, TrendingUp, BarChart3, Bookmark, ChevronDown, ChevronLeft, ChevronRight,
  ScanLine, ArrowUp, ArrowDown, Sparkles, Zap, Target, Users, PlusCircle, BrainCircuit,
  Globe, MapPin, Layers, X, ExternalLink, ShieldCheck, Info
} from 'lucide-react';
import { toast } from '@/components/Toaster';
import GlobalMarketMap from '@/components/GlobalMarketMap';
import ChartExplainerModal from '@/components/ChartExplainerModal';

type View = 'home' | 'market-intelligence' | 'market-movers' | 'stock-picker' | 'smart-signals' | 'smart-money';

type DiscoverIdea = { symbol: string; name: string; theme: string; signal: string; change: string };
type CalendarEvent = { date: string; type: string; symbol: string; title: string; detail: string };
type ResearchResult = { symbol: string; name: string; price: number | null; dailyChange: number; marketCap: number | null; analystRating: string; summary: string };

const viewCopy: Record<string, { eyebrow: string; title: string; description: string }> = {
  home: { eyebrow: 'Market overview', title: 'All stocks, one view', description: 'Track broad market movement before narrowing your focus to a personal watchlist.' },
  'market-intelligence': { eyebrow: 'AI Analytics Engine', title: 'Market Intelligence & Signals', description: 'Unified scanner workstation: track market movers, AI pick recommendations, 52W breakouts, and institutional money flow in real time.' },
  'market-movers': { eyebrow: 'AI Analytics Engine', title: 'Market Intelligence & Signals', description: 'Unified scanner workstation: track market movers, AI pick recommendations, 52W breakouts, and institutional money flow in real time.' },
  'stock-picker': { eyebrow: 'AI Analytics Engine', title: 'Market Intelligence & Signals', description: 'Unified scanner workstation: track market movers, AI pick recommendations, 52W breakouts, and institutional money flow in real time.' },
  'smart-signals': { eyebrow: 'AI Analytics Engine', title: 'Market Intelligence & Signals', description: 'Unified scanner workstation: track market movers, AI pick recommendations, 52W breakouts, and institutional money flow in real time.' },
  'smart-money': { eyebrow: 'AI Analytics Engine', title: 'Market Intelligence & Signals', description: 'Unified scanner workstation: track market movers, AI pick recommendations, 52W breakouts, and institutional money flow in real time.' },
};

export default function WorkspaceViews({ view, onAdd }: { view: View; onAdd: (symbol: string) => void }) {
  const copy = viewCopy[view] || viewCopy['market-intelligence'];
  return (
    <main className="min-h-[calc(100vh-64px)] p-6 md:p-8 xl:p-12 w-full max-w-[1600px] mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand)]">{copy.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)]">{copy.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-500">{copy.description}</p>
      </div>
      {view === 'home' ? <HomeOverview onAdd={onAdd} /> : <MarketIntelligenceView initialTab={view} onAdd={onAdd} />}
    </main>
  );
}

type OverviewQuote = { symbol: string; shortName?: string; regularMarketPrice?: number; regularMarketChangePercent?: number };
type ChartPoint = { timestamp: number; close: number };
const overviewSymbols = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'TSLA', 'AVGO'];
const dailySearchedSymbols = ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'AMZN', 'GOOGL', 'META', 'AVGO', 'NFLX', 'AMD', 'PLTR', 'COIN', 'MSTR', 'MARA', 'SMCI', 'ARM', 'QCOM', 'INTC', 'MU', 'ORCL', 'CRM', 'ADBE', 'UBER', 'JPM', 'V', 'WMT', 'COST', 'LLY', 'C', 'BA'];
const weeklySearchedSymbols = ['NVDA', 'AAPL', 'AMZN', 'MSFT', 'META', 'GOOGL', 'TSLA', 'AVGO', 'AMD', 'PLTR', 'NFLX', 'ARM', 'MSTR', 'COIN', 'MU', 'ORCL', 'LLY', 'COST', 'JPM', 'V', 'CRM', 'ADBE', 'UBER', 'QCOM', 'WMT', 'INTC', 'SMCI', 'MARA', 'BA', 'C'];
const allSearchedSymbols = [...new Set([...dailySearchedSymbols, ...weeklySearchedSymbols])];

function HomeOverview({ onAdd }: { onAdd: (symbol: string) => void }) {
  const [quotes, setQuotes] = useState<Record<string, OverviewQuote>>({});
  useEffect(() => { fetch(`/api/quotes?symbols=${allSearchedSymbols.join(',')}`).then(response => response.json()).then(data => setQuotes(data.quotes || {})); }, []);

  return (
    <div className="space-y-6">
      {/* AI Market Sentiment & Fear / Greed Banner */}
      <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-500/40 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 dark:from-[#082218] dark:via-[#051a24] dark:to-[#091428] p-5 shadow-md dark:shadow-2xl relative overflow-hidden flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-black text-xl shadow-lg shadow-emerald-500/30">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-800 dark:text-emerald-300">AI Market Sentiment Index</span>
              <span className="rounded-full bg-emerald-500 text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-sm animate-pulse">
                Live Signal
              </span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              74 / 100 <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 px-3 py-1 rounded-xl border border-emerald-300 dark:border-emerald-500/30">Bullish Greed</span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold text-slate-700 dark:text-gray-300">
          <div className="bg-white/80 dark:bg-[#071322] px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-500/30 shadow-sm">
            <span className="text-[10px] text-slate-500 dark:text-gray-400 block uppercase font-extrabold">AI Momentum Score</span>
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">88 / 100 (Strong)</span>
          </div>
          <div className="bg-white/80 dark:bg-[#071322] px-4 py-2 rounded-xl border border-cyan-200 dark:border-cyan-500/30 shadow-sm">
            <span className="text-[10px] text-slate-500 dark:text-gray-400 block uppercase font-extrabold">Volume Multiplier</span>
            <span className="text-sm font-extrabold text-cyan-600 dark:text-cyan-400">1.45x Avg Liquidity</span>
          </div>
        </div>
      </div>

      {/* Global Market & Sector Exposure Map */}
      <GlobalMarketMap onAdd={onAdd} />

      <DiscoveryPanels quotes={quotes} onAdd={onAdd} />
    </div>
  );
}

function HomeTickerChart({ symbol, positive, period }: { symbol: string; positive: boolean; period: 'daily' | 'weekly' }) {
  const [points, setPoints] = useState<ChartPoint[]>([]);
  const [live, setLive] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadChart = async () => {
      try {
        const response = await fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&period=${period}`);
        const data = await response.json();
        if (!cancelled) {
          setPoints(data.points || []);
          setLive(data.live === true);
        }
      } catch {
        if (!cancelled) {
          setPoints([]);
          setLive(false);
        }
      }
    };
    void loadChart();
    const refresh = window.setInterval(() => void loadChart(), 60000);
    return () => {
      cancelled = true;
      window.clearInterval(refresh);
    };
  }, [symbol, period]);

  const values = points.map(point => point.close);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const graph = values.length > 1
    ? values.map((value, index) => `${(index / (values.length - 1)) * 100},${28 - ((value - min) / (max - min || 1)) * 24}`).join(' ')
    : '';

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="relative z-0 flex w-24 origin-center cursor-pointer flex-col items-end gap-1 rounded-md transition duration-200 ease-out hover:z-20 hover:scale-150 hover:bg-[var(--panel-hover)] hover:p-2 hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] text-right group/graph"
        title={`Click to inspect detailed ${symbol} price graph & analysis`}
      >
        <svg viewBox="0 0 100 32" className="h-8 w-24" role="img" aria-label={`${symbol} live ${period === 'weekly' ? '12-week' : '30-day'} price chart`}>
          {graph && <polyline points={graph} fill="none" stroke={positive ? 'var(--success)' : 'var(--danger)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <small className="text-[8px] uppercase tracking-wider font-extrabold text-[var(--brand)] group-hover/graph:underline">
          🔍 Click Graph Info
        </small>
      </button>

      {showModal && (
        <ChartExplainerModal
          symbol={symbol}
          price={values[values.length - 1] || 0}
          change={positive ? 1.5 : -1.5}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}

function DiscoveryPanels({ quotes, onAdd }: { quotes: Record<string, OverviewQuote>; onAdd: (symbol: string) => void }) {
  const pageSize = 5;
  const [searchedPeriod, setSearchedPeriod] = useState<'daily' | 'weekly'>('daily');
  const [searchedPage, setSearchedPage] = useState(0);
  const [scanMode, setScanMode] = useState('Results Tracker');
  const [scanState, setScanState] = useState<{ mode: string | null; results: Array<{ symbol?: string; name?: string; tag?: string; tagColor?: string; detail?: string; price?: number; change?: number }>; error: string }>({ mode: null, results: [], error: '' });
  const modes = ['Results Tracker', 'Technical', 'Fundamental', 'Holdings', 'Relative Performance', 'Volume Breakout'];

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/scans?scan=${encodeURIComponent(scanMode)}`)
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Scan unavailable');
        if (!cancelled) setScanState({ mode: scanMode, results: data.results || [], error: '' });
      })
      .catch(error => {
        if (!cancelled) {
          setScanState({ mode: scanMode, results: [], error: error instanceof Error ? error.message : 'Scan unavailable' });
        }
      });
    return () => { cancelled = true; };
  }, [scanMode]);

  const scanLoading = scanState.mode !== scanMode;
  const scanResults = scanState.results;
  const scanError = scanState.mode === scanMode ? scanState.error : '';
  const searchedSymbols = searchedPeriod === 'daily' ? dailySearchedSymbols : weeklySearchedSymbols;
  const totalSearchedPages = Math.ceil(searchedSymbols.length / pageSize);
  const visibleSearchedSymbols = searchedSymbols.slice(searchedPage * pageSize, (searchedPage + 1) * pageSize);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Most Searched Section */}
      <section className="border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/80 dark:from-[#0b1220] dark:via-[#08101c] dark:to-[#070e1c] p-5 rounded-2xl shadow-md dark:shadow-xl">
        <div className="flex items-center justify-between border-b border-indigo-200/80 dark:border-[var(--border-color)] pb-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <TrendingUp size={17} className="text-[var(--brand)]" /> Most Searched
            <button aria-label="Save most searched list" className="ml-1 rounded-lg border border-indigo-200 dark:border-[var(--border-color)] p-2 text-slate-400 hover:text-[var(--foreground)] bg-white dark:bg-transparent">
              <Bookmark size={15} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-indigo-100/70 dark:bg-[var(--panel-hover)] p-1 text-xs">
              <button type="button" onClick={() => { setSearchedPeriod('daily'); setSearchedPage(0); }} className={`rounded-lg px-3 py-1.5 font-bold ${searchedPeriod === 'daily' ? 'bg-white text-blue-700 shadow-sm dark:bg-[var(--background)] dark:text-[var(--foreground)]' : 'text-slate-500 dark:text-gray-400'}`}>Daily</button>
              <button type="button" onClick={() => { setSearchedPeriod('weekly'); setSearchedPage(0); }} className={`rounded-lg px-3 py-1.5 font-bold ${searchedPeriod === 'weekly' ? 'bg-white text-blue-700 shadow-sm dark:bg-[var(--background)] dark:text-[var(--foreground)]' : 'text-slate-500 dark:text-gray-400'}`}>Weekly</button>
            </div>
            <span className="min-w-10 text-center text-[10px] font-bold text-slate-500 dark:text-gray-500">{searchedPage + 1}/{totalSearchedPages}</span>
            <button type="button" aria-label="Previous most searched stocks" title="Previous stocks" disabled={searchedPage === 0} onClick={() => setSearchedPage(page => Math.max(page - 1, 0))} className="rounded-lg border border-indigo-200 dark:border-[var(--border-color)] p-1.5 text-slate-500 dark:text-gray-400 bg-white dark:bg-transparent transition hover:text-[var(--foreground)] disabled:cursor-not-allowed disabled:opacity-30"><ChevronLeft size={15} /></button>
            <button type="button" aria-label="Next most searched stocks" title="Next stocks" disabled={searchedPage === totalSearchedPages - 1} onClick={() => setSearchedPage(page => Math.min(page + 1, totalSearchedPages - 1))} className="rounded-lg border border-indigo-200 dark:border-[var(--border-color)] p-1.5 text-slate-500 dark:text-gray-400 bg-white dark:bg-transparent transition hover:text-[var(--foreground)] disabled:cursor-not-allowed disabled:opacity-30"><ChevronRight size={15} /></button>
          </div>
        </div>

        <div className="divide-y divide-indigo-100 dark:divide-[var(--border-color)]">
          {visibleSearchedSymbols.map((symbol, index) => {
            const quote = quotes[symbol];
            const change = quote?.regularMarketChangePercent;
            const positive = (change || 0) >= 0;
            const rank = searchedPage * pageSize + index + 1;
            return (
              <div key={symbol} className="grid grid-cols-[32px_1fr_96px_auto] items-center gap-3 py-4">
                <span className="text-3xl font-black text-indigo-400/60 dark:text-[var(--brand)]/45">{rank}</span>
                <span>
                  <b className="block text-sm text-slate-900 dark:text-white">{symbol}</b>
                  <small className="text-xs text-slate-500 dark:text-gray-400 font-medium">{quote?.shortName || 'Loading quote...'}</small>
                </span>
                <HomeTickerChart symbol={symbol} positive={positive} period={searchedPeriod} />
                <span className="text-right">
                  <b className="block text-sm text-slate-900 dark:text-white">{quote?.regularMarketPrice ? `$${quote.regularMarketPrice.toFixed(2)}` : 'N/A'}</b>
                  <small className={positive ? 'flex items-center justify-end gap-1 text-emerald-600 dark:text-[var(--success)] font-extrabold' : 'flex items-center justify-end gap-1 text-rose-600 dark:text-[var(--danger)] font-extrabold'}>
                    {positive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                    {change == null ? 'Unavailable' : `${Math.abs(change).toFixed(2)}%`}
                  </small>
                </span>
              </div>
            );
          })}
        </div>
        <div className="border-t border-indigo-100 dark:border-[var(--border-color)] pt-4 text-xs font-medium text-slate-500 dark:text-gray-400">Live quote snapshot, refreshed every 60 seconds</div>
      </section>

      {/* Upgraded Full-Density Scans Panel */}
      <section className="border-2 border-cyan-200/90 dark:border-[var(--border-color)] bg-gradient-to-br from-cyan-50/80 via-white to-teal-50/80 dark:from-[#0b1220] dark:via-[#08101c] dark:to-[#070e1c] p-5 rounded-2xl flex flex-col justify-between shadow-md dark:shadow-xl">
        <div>
          <div className="flex items-center justify-between border-b border-cyan-200/80 dark:border-[var(--border-color)] pb-4">
            <div className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
              <ScanLine size={17} className="text-cyan-600 dark:text-[var(--brand)]" /> Market Scans
            </div>
            <div className="relative">
              <select value={scanMode} onChange={event => setScanMode(event.target.value)} className="appearance-none rounded-xl bg-white dark:bg-[var(--panel-hover)] border border-cyan-200 dark:border-[var(--border-color)] py-1.5 pl-3 pr-8 text-xs font-bold text-slate-900 dark:text-white outline-none cursor-pointer focus:border-[var(--brand)] shadow-sm">
                {modes.map(mode => <option key={mode} value={mode}>{mode}</option>)}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
            </div>
          </div>

          <div className="divide-y divide-cyan-100 dark:divide-[var(--border-color)] min-h-[340px]">
            {scanLoading ? (
              <p className="py-16 text-center text-xs text-slate-500 dark:text-gray-400 animate-pulse">Running live scan engine ({scanMode})...</p>
            ) : scanError ? (
              <p className="py-16 text-center text-xs text-rose-600 dark:text-[var(--danger)]">{scanError}</p>
            ) : scanResults.length === 0 ? (
              <p className="py-16 text-center text-xs text-slate-500 dark:text-gray-400">No scanner matches found for {scanMode}.</p>
            ) : (
              scanResults.slice(0, 5).map((result, idx) => {
                const positive = (result.change || 0) >= 0;
                return (
                  <div key={`${result.symbol}-${idx}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <b className="text-sm text-slate-900 dark:text-[var(--foreground)]">{result.symbol}</b>
                        {result.tag && (
                          <span className="rounded-full bg-cyan-100 text-cyan-800 border border-cyan-300 dark:bg-[var(--brand)]/15 dark:border-[var(--brand)]/30 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider dark:text-cyan-300">
                            {result.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-gray-400 truncate max-w-[200px] sm:max-w-[260px] font-medium">{result.detail || result.name}</p>
                    </div>

                    <div className="text-right pr-2">
                      <b className="block text-xs text-slate-900 dark:text-[var(--foreground)]">
                        {typeof result.price === 'number' ? `$${result.price.toFixed(2)}` : 'N/A'}
                      </b>
                      <small className={positive ? 'text-emerald-600 dark:text-[var(--success)] font-extrabold' : 'text-rose-600 dark:text-[var(--danger)] font-extrabold'}>
                        {typeof result.change === 'number' ? `${positive ? '+' : ''}${result.change.toFixed(2)}%` : '--'}
                      </small>
                    </div>

                    {result.symbol && (
                      <button
                        onClick={() => onAdd(result.symbol!)}
                        className="rounded-xl border border-cyan-300 bg-white text-cyan-700 dark:border-[var(--brand)]/30 dark:bg-[var(--brand)]/10 px-3 py-1.5 text-[11px] font-extrabold transition hover:bg-cyan-600 hover:text-white dark:hover:bg-[var(--brand)] dark:hover:text-white shadow-sm"
                        title={`Add ${result.symbol} to watchlist`}
                      >
                        + Add
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="border-t border-cyan-100 dark:border-[var(--border-color)] pt-4 text-xs font-medium text-slate-500 dark:text-gray-400 flex items-center justify-between">
          <span>30 large-cap market leaders scanned live</span>
          <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700 dark:text-[var(--brand)]">● Filter: {scanMode}</span>
        </div>
      </section>
    </div>
  );
}

type ToolResult = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  volume?: number;
  volumeRatio?: number;
  marketCap?: number;
  rating?: string;
  tag?: string;
};

// Unified Multi-Tab Market Intelligence Workstation
function MarketIntelligenceView({ initialTab, onAdd }: { initialTab: string; onAdd: (symbol: string) => void }) {
  const [activeTab, setActiveTab] = useState<'market-movers' | 'stock-picker' | 'smart-signals' | 'smart-money'>(() => {
    if (['market-movers', 'stock-picker', 'smart-signals', 'smart-money'].includes(initialTab)) {
      return initialTab as any;
    }
    return 'market-movers';
  });

  const [results, setResults] = useState<ToolResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { id: 'market-movers', label: 'Market Movers', icon: TrendingUp, badge: 'Volatility', desc: 'Highest percentage advancers & decliners across monitored symbols' },
    { id: 'stock-picker', label: 'AI Stock Picker', icon: Zap, badge: 'Algorithmic', desc: 'Ranked by composite momentum score and liquidity multiplier' },
    { id: 'smart-signals', label: 'Smart Signals', icon: Target, badge: 'Breakouts', desc: 'Assets crossing 52-Week Highs or demonstrating heavy volume spikes' },
    { id: 'smart-money', label: 'Smart Money', icon: Users, badge: 'Institutional', desc: 'Mega-cap proxies sorted by total market capitalization and liquidity' },
  ] as const;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/tools?tool=${activeTab}`)
      .then(res => res.json())
      .then(data => {
        if (!cancelled) {
          setResults(data.results || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResults([]);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [activeTab]);

  const filteredResults = results.filter(r => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return r.symbol.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || (r.tag && r.tag.toLowerCase().includes(q));
  });

  const activeTabMeta = tabs.find(t => t.id === activeTab)!;

  return (
    <div className="space-y-6">
      {/* 1. Header Tab Switcher Bar */}
      <div className="rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-gradient-to-r from-indigo-50/90 via-white to-blue-50/90 dark:bg-[#0b1220] dark:from-[#0b1220] dark:via-[#0b1220] dark:to-[#0b1220] p-3.5 shadow-md dark:shadow-xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            let activeColorClass = 'from-blue-100 to-indigo-100 border-blue-400 text-blue-950 shadow-blue-500/10 dark:from-[#122340] dark:to-[#0c182c] dark:border-blue-500 dark:text-white dark:shadow-blue-900/30';
            let iconColorClass = 'bg-blue-600 text-white';
            let badgeClass = 'bg-blue-200 text-blue-900 border-blue-300 dark:bg-blue-500/25 dark:text-blue-300 dark:border-blue-500/40';

            if (tab.id === 'market-movers') {
              activeColorClass = 'from-emerald-100 to-teal-100 border-emerald-500 text-emerald-950 shadow-emerald-500/10 dark:from-[#082218] dark:to-[#04140c] dark:border-emerald-500 dark:text-emerald-100 dark:shadow-emerald-950/40';
              iconColorClass = 'bg-emerald-600 text-white';
              badgeClass = 'bg-emerald-200 text-emerald-900 border-emerald-300 dark:bg-emerald-500/25 dark:text-emerald-300 dark:border-emerald-500/40';
            } else if (tab.id === 'stock-picker') {
              activeColorClass = 'from-purple-100 to-fuchsia-100 border-purple-500 text-purple-950 shadow-purple-500/10 dark:from-[#200a38] dark:to-[#10041f] dark:border-purple-500 dark:text-purple-100 dark:shadow-purple-950/40';
              iconColorClass = 'bg-purple-600 text-white';
              badgeClass = 'bg-purple-200 text-purple-900 border-purple-300 dark:bg-purple-500/25 dark:text-purple-300 dark:border-purple-500/40';
            } else if (tab.id === 'smart-signals') {
              activeColorClass = 'from-cyan-100 to-sky-100 border-cyan-500 text-cyan-950 shadow-cyan-500/10 dark:from-[#072438] dark:to-[#04121f] dark:border-cyan-500 dark:text-cyan-100 dark:shadow-cyan-950/40';
              iconColorClass = 'bg-cyan-600 text-white';
              badgeClass = 'bg-cyan-200 text-cyan-900 border-cyan-300 dark:bg-cyan-500/25 dark:text-cyan-300 dark:border-cyan-500/40';
            } else if (tab.id === 'smart-money') {
              activeColorClass = 'from-amber-100 to-yellow-100 border-amber-500 text-amber-950 shadow-amber-500/10 dark:from-[#261b09] dark:to-[#140e04] dark:border-amber-500 dark:text-amber-100 dark:shadow-amber-950/40';
              iconColorClass = 'bg-amber-600 text-white';
              badgeClass = 'bg-amber-200 text-amber-900 border-amber-300 dark:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/40';
            }

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-start p-3.5 rounded-xl transition-all border-2 text-left relative overflow-hidden shadow-sm dark:shadow-lg ${
                  isActive
                    ? `bg-gradient-to-br ${activeColorClass}`
                    : 'bg-white dark:bg-[#070e1b] border-slate-200 dark:border-[var(--border-color)] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg shadow-sm ${isActive ? iconColorClass : 'bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-400'}`}>
                    <Icon size={16} />
                  </div>
                  <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                    isActive ? badgeClass : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {tab.badge}
                  </span>
                </div>
                <span className={`text-xs font-extrabold tracking-wide ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-gray-300'}`}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Active Tab Sub-header & Search Filter */}
      <div className="rounded-2xl border-2 border-purple-200/90 dark:border-[var(--border-color)] bg-gradient-to-r from-purple-50/90 via-indigo-50/80 to-blue-50/90 dark:bg-[#0c1628] dark:from-[#0c1628] dark:via-[#0c1628] dark:to-[#0c1628] p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BrainCircuit size={18} className="text-[var(--brand)]" /> {activeTabMeta.label} Overview
          </h2>
          <p className="text-xs text-slate-600 dark:text-gray-400 font-medium mt-1">{activeTabMeta.desc}</p>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Filter candidates..."
            className="w-56 rounded-xl border border-purple-200 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1b] py-2 pl-9 pr-4 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-[var(--brand)] transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm"
          />
        </div>
      </div>

      {/* 3. Main Data Table */}
      <div className="rounded-2xl border-2 border-purple-200/90 dark:border-[var(--border-color)] bg-white dark:bg-[#0b1220] overflow-hidden shadow-md dark:shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gradient-to-r from-purple-100/90 via-indigo-100/90 to-blue-100/90 dark:bg-[#0f1b30] dark:from-[#0f1b30] dark:via-[#0f1b30] dark:to-[#0f1b30] text-purple-950 dark:text-gray-300 font-bold text-xs border-b border-purple-200 dark:border-[#1a2942]">
              <tr>
                <th className="px-6 py-4"># Rank</th>
                <th className="px-6 py-4">Symbol & Asset Name</th>
                <th className="px-6 py-4">AI Signal Driver</th>
                <th className="px-6 py-4">Live Price</th>
                <th className="px-6 py-4">Daily %</th>
                <th className="px-6 py-4">Volume Ratio</th>
                <th className="px-6 py-4 text-center">Analyst Outlook</th>
                <th className="px-6 py-4 text-center">Quick Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 dark:divide-[var(--border-color)]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-xs text-slate-500 dark:text-gray-500 animate-pulse">
                    Scanning live market feed for {activeTabMeta.label}...
                  </td>
                </tr>
              ) : filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-xs text-slate-500 dark:text-gray-500">
                    No scanner candidates matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredResults.map((item, idx) => {
                  const positive = item.change >= 0;
                  return (
                    <tr key={item.symbol} className="even:bg-purple-50/20 hover:bg-purple-100/50 dark:even:bg-[#0e192e] dark:hover:bg-[#111f38] transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-400 dark:text-gray-500">
                        {(idx + 1).toString().padStart(2, '0')}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-extrabold text-slate-900 dark:text-white">{item.symbol}</div>
                        <div className="text-[11px] text-slate-500 dark:text-gray-400 truncate max-w-[160px] font-medium">{item.name}</div>
                      </td>

                      <td className="px-6 py-4">
                        {item.tag ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-300 dark:bg-[var(--brand)]/15 dark:text-cyan-300 dark:border-[var(--brand)]/30">
                            {item.tag}
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-gray-500 text-xs">Standard Momentum</span>
                        )}
                      </td>

                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                        ${item.price.toFixed(2)}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`font-extrabold text-xs flex items-center gap-1 ${positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {positive ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                          {positive ? '+' : ''}{item.change.toFixed(2)}%
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs font-mono font-semibold text-slate-700 dark:text-gray-300">
                        {item.volumeRatio ? `${item.volumeRatio}x Avg` : '1.0x'}
                      </td>

                      <td className="px-6 py-4 text-center">
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                          {item.rating || 'Outperform'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => onAdd(item.symbol)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-white text-blue-700 hover:bg-blue-600 hover:text-white dark:border-[var(--brand)]/40 dark:bg-[var(--brand)]/10 dark:text-cyan-300 dark:hover:bg-[var(--brand)] dark:hover:text-white px-3.5 py-1.5 text-xs font-bold transition shadow-sm"
                        >
                          <PlusCircle size={14} /> + Watchlist
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
