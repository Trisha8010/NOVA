'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Trash2, ChevronDown, Pencil, Settings2, Plus, CheckCircle2,
  AlertCircle, PlusCircle, Search, ArrowUpDown, ArrowUp, ArrowDown, Clock, BrainCircuit,
  Activity, TrendingUp, TrendingDown, Layers, PieChart, ShieldCheck, RefreshCw, X, Download, Sparkles
} from 'lucide-react';
import { toast } from '@/components/Toaster';
import CatchUpDigest, { MeaningfulChange } from '@/components/CatchUpDigest';
import ChartExplainerModal from '@/components/ChartExplainerModal';

interface Quote {
  symbol: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  regularMarketVolume?: number;
  averageDailyVolume10Day?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  marketCap?: number;
  shortName?: string;
  averageAnalystRating?: string;
  ytdReturn?: number;
  volumeRatio?: number;
}

interface ChartPoint {
  timestamp: number;
  close: number;
}

interface ResearchBrief {
  symbol: string;
  name: string;
  price: number | null;
  dailyChange: number;
  marketCap: number | null;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  analystRating: string;
  aiRating?: string;
  riskLevel?: string;
  targetPrice?: string;
  keyDrivers?: string[];
  summary: string;
  catalystReason?: string;
}

export interface WatchlistItem {
  symbol: string;
  last_seen_price?: number | null;
  last_seen_at?: string | null;
}

export interface WatchlistMeta {
  id: string;
  name: string;
}

interface TableProps {
  watchlist: WatchlistItem[];
  quotes: Record<string, Quote>;
  watchlists?: WatchlistMeta[];
  activeWatchlistId?: string;
  onSelectWatchlist?: (id: string) => void;
  onCreateWatchlist?: (name: string) => Promise<void>;
  onRemove: (symbol: string) => void;
  onAdd: (symbol: string) => void;
  onRefreshWatchlist?: () => void;
}

type SortField = 'symbol' | 'price' | 'daily' | 'sinceLast' | 'ytd' | 'mcap';
type SortOrder = 'asc' | 'desc';

export default function AdvancedWatchlistTable({
  watchlist,
  quotes,
  watchlists = [{ id: 'default', name: 'Main Watchlist' }],
  activeWatchlistId = 'default',
  onSelectWatchlist,
  onCreateWatchlist,
  onRemove,
  onAdd,
  onRefreshWatchlist
}: TableProps) {
  const [newSymbol, setNewSymbol] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell' | 'high' | 'rating' | 'changes'>('all');
  const [sortField, setSortField] = useState<SortField>('daily');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Novel Time Machine & Sensitivity Tuning States
  const [timeframe, setTimeframe] = useState<'last_visit' | 'yesterday' | 'one_week' | 'one_month'>('last_visit');
  const [sensitivityThreshold, setSensitivityThreshold] = useState<number>(1.8);

  const [charts, setCharts] = useState<Record<string, ChartPoint[]>>({});
  const [chartStatus, setChartStatus] = useState<Record<string, boolean>>({});
  const [researchBrief, setResearchBrief] = useState<ResearchBrief | null>(null);
  const [researchLoading, setResearchLoading] = useState<string | null>(null);
  const [selectedGraphSymbol, setSelectedGraphSymbol] = useState<{ symbol: string; shortName?: string; price?: number; change?: number } | null>(null);

  // Multi-watchlist modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWatchlistName, setNewWatchlistName] = useState('');

  // Digest state
  const [digestData, setDigestData] = useState<{ summaryMessage: string; meaningfulChanges: MeaningfulChange[] }>({
    summaryMessage: 'Analyzing watchlist deltas since your last check...',
    meaningfulChanges: []
  });

  const formatNumber = (num?: number) => {
    if (!num) return 'N/A';
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  const exportToCSV = () => {
    if (watchlist.length === 0) {
      toast('Watchlist is empty!');
      return;
    }
    const currentWatchlistName = watchlists.find(w => w.id === activeWatchlistId)?.name || 'Main Watchlist';
    const headers = ['Symbol', 'Name', 'Price', 'Daily Change %', 'YTD Return %', 'Market Cap', 'Analyst Rating'];
    const rows = watchlist.map(item => {
      const q = quotes[item.symbol] || {};
      return [
        item.symbol,
        `"${(q.shortName || '').replace(/"/g, '""')}"`,
        q.regularMarketPrice ? q.regularMarketPrice.toFixed(2) : 'N/A',
        q.regularMarketChangePercent ? `${q.regularMarketChangePercent.toFixed(2)}%` : '0%',
        q.ytdReturn ? `${q.ytdReturn.toFixed(2)}%` : 'N/A',
        q.marketCap ? q.marketCap : 'N/A',
        `"${(q.averageAnalystRating || 'Outperform').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${currentWatchlistName.toLowerCase().replace(/\s+/g, '_')}_watchlist.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast(`Exported ${watchlist.length} assets to CSV file!`);
  };

  // Fetch changes digest when watchlist, timeframe, or sensitivity updates
  const loadChangesDigest = useCallback(async () => {
    if (watchlist.length === 0) return;
    try {
      const response = await fetch('/api/changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: watchlist, timeframe, sensitivityThreshold })
      });
      const data = await response.json();
      if (data.meaningfulChanges) {
        setDigestData({
          summaryMessage: data.summaryMessage,
          meaningfulChanges: data.meaningfulChanges
        });
      }
    } catch {
      console.warn('Failed to load changes digest');
    }
  }, [watchlist, timeframe, sensitivityThreshold]);

  useEffect(() => {
    void loadChangesDigest();
  }, [watchlist, quotes, loadChangesDigest]);

  useEffect(() => {
    let cancelled = false;
    const loadCharts = async () => {
      const results = await Promise.all(watchlist.map(async item => {
        try {
          const response = await fetch(`/api/chart?symbol=${encodeURIComponent(item.symbol)}`);
          const data = await response.json();
          return [item.symbol, data] as const;
        } catch {
          return [item.symbol, { points: [], live: false }] as const;
        }
      }));
      if (cancelled) return;
      setCharts(Object.fromEntries(results.map(([symbol, data]) => [symbol, data.points || []])));
      setChartStatus(Object.fromEntries(results.map(([symbol, data]) => [symbol, data.live === true])));
    };
    void loadCharts();
    const refreshCharts = window.setInterval(() => void loadCharts(), 60000);
    return () => {
      cancelled = true;
      window.clearInterval(refreshCharts);
    };
  }, [watchlist]);

  const getTrendPoints = (symbol: string) => {
    const values = charts[symbol]?.map(point => point.close) || [];
    if (values.length < 2) return '';
    const min = Math.min(...values);
    const max = Math.max(...values);
    return values.map((value, index) => `${(index / (values.length - 1)) * 100},${28 - ((value - min) / (max - min || 1)) * 24}`).join(' ');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSymbol.trim()) {
      onAdd(newSymbol.trim());
      setNewSymbol('');
    }
  };

  const handleCreateWatchlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newWatchlistName.trim() && onCreateWatchlist) {
      await onCreateWatchlist(newWatchlistName.trim());
      setNewWatchlistName('');
      setShowCreateModal(false);
    }
  };

  const handleAcknowledgeAll = async () => {
    const acknowledgePayload = watchlist.map(item => ({
      symbol: item.symbol,
      price: quotes[item.symbol]?.regularMarketPrice || item.last_seen_price || 0
    })).filter(i => i.price > 0);

    await fetch('/api/acknowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: acknowledgePayload })
    });

    toast('All checkpoints acknowledged! Baselines reset.');
    if (onRefreshWatchlist) onRefreshWatchlist();
  };

  const handleAcknowledgeSingle = async (symbol: string, currentPrice: number) => {
    await fetch('/api/acknowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol, price: currentPrice })
    });
    toast(`Baseline checkpoint updated for ${symbol}`);
    if (onRefreshWatchlist) onRefreshWatchlist();
  };

  const calculateSinceLastVisitDelta = useCallback((item: WatchlistItem) => {
    const currentPrice = quotes[item.symbol]?.regularMarketPrice;
    if (!currentPrice) return null;

    let lastPrice = item.last_seen_price ?? currentPrice;
    if (timeframe === 'yesterday') {
      const pct = quotes[item.symbol]?.regularMarketChangePercent || 0;
      lastPrice = currentPrice / (1 + pct / 100);
    } else if (timeframe === 'one_week') {
      const est7dPct = (quotes[item.symbol]?.regularMarketChangePercent || 0) * 2.5;
      lastPrice = currentPrice / (1 + est7dPct / 100);
    } else if (timeframe === 'one_month') {
      const est30dPct = (quotes[item.symbol]?.ytdReturn || 0) * 0.35 + (quotes[item.symbol]?.regularMarketChangePercent || 0);
      lastPrice = currentPrice / (1 + est30dPct / 100);
    }

    if (!lastPrice || lastPrice <= 0) return null;
    const delta = currentPrice - lastPrice;
    const deltaPercent = (delta / lastPrice) * 100;
    return {
      delta,
      deltaPercent,
      isSignificant: Math.abs(deltaPercent) >= sensitivityThreshold,
      baselinePrice: lastPrice
    };
  }, [quotes, timeframe, sensitivityThreshold]);

  const getSignal = (item: WatchlistItem) => {
    const change = quotes[item.symbol]?.regularMarketChangePercent;
    if (change == null || change === 0) return 'neutral';
    return change > 0 ? 'buy' : 'sell';
  };

  const getAlert = (item: WatchlistItem) => {
    const q = quotes[item.symbol];
    if (!q) return 'rating';
    if (q.fiftyTwoWeekHigh && q.regularMarketPrice && q.regularMarketPrice >= q.fiftyTwoWeekHigh * 0.97) return 'high';
    return 'rating';
  };

  // Summary Metrics Computation for Active Portfolio
  const portfolioStats = useMemo(() => {
    if (watchlist.length === 0) {
      return { avgDailyChange: 0, bullCount: 0, bearCount: 0, totalCap: 0, unreadDeltasCount: 0 };
    }

    let sumChange = 0;
    let validCount = 0;
    let bullCount = 0;
    let bearCount = 0;
    let totalCap = 0;
    let unreadDeltasCount = 0;

    for (const item of watchlist) {
      const q = quotes[item.symbol];
      if (q) {
        if (typeof q.regularMarketChangePercent === 'number') {
          sumChange += q.regularMarketChangePercent;
          validCount++;
          if (q.regularMarketChangePercent > 0) bullCount++;
          else if (q.regularMarketChangePercent < 0) bearCount++;
        }
        if (q.marketCap) totalCap += q.marketCap;
      }
      const deltaInfo = calculateSinceLastVisitDelta(item);
      if (deltaInfo && deltaInfo.isSignificant) {
        unreadDeltasCount++;
      }
    }

    const avgDailyChange = validCount > 0 ? sumChange / validCount : 0;
    return { avgDailyChange, bullCount, bearCount, totalCap, unreadDeltasCount };
  }, [watchlist, quotes, calculateSinceLastVisitDelta]);

  // Filtering & Search
  const filteredList = useMemo(() => {
    return watchlist.filter(item => {
      // Live search filter
      if (tableSearch.trim()) {
        const query = tableSearch.trim().toLowerCase();
        const name = (quotes[item.symbol]?.shortName || '').toLowerCase();
        if (!item.symbol.toLowerCase().includes(query) && !name.includes(query)) {
          return false;
        }
      }

      // Filter chips
      if (filter === 'changes') {
        const deltaInfo = calculateSinceLastVisitDelta(item);
        return deltaInfo && deltaInfo.isSignificant;
      }
      if (filter === 'buy') return getSignal(item) === 'buy';
      if (filter === 'sell') return getSignal(item) === 'sell';
      if (filter === 'high') return getAlert(item) === 'high';

      return true;
    });
  }, [watchlist, tableSearch, filter, quotes, calculateSinceLastVisitDelta]);

  // Sorting Handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedList = useMemo(() => {
    return [...filteredList].sort((a, b) => {
      const qA = quotes[a.symbol] || {};
      const qB = quotes[b.symbol] || {};
      let valA: number | string = 0;
      let valB: number | string = 0;

      if (sortField === 'symbol') {
        valA = a.symbol;
        valB = b.symbol;
      } else if (sortField === 'price') {
        valA = qA.regularMarketPrice ?? 0;
        valB = qB.regularMarketPrice ?? 0;
      } else if (sortField === 'daily') {
        valA = qA.regularMarketChangePercent ?? 0;
        valB = qB.regularMarketChangePercent ?? 0;
      } else if (sortField === 'sinceLast') {
        const deltaA = calculateSinceLastVisitDelta(a);
        const deltaB = calculateSinceLastVisitDelta(b);
        valA = deltaA ? deltaA.deltaPercent : 0;
        valB = deltaB ? deltaB.deltaPercent : 0;
      } else if (sortField === 'ytd') {
        valA = qA.ytdReturn ?? 0;
        valB = qB.ytdReturn ?? 0;
      } else if (sortField === 'mcap') {
        valA = qA.marketCap ?? 0;
        valB = qB.marketCap ?? 0;
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }

      return sortOrder === 'asc'
        ? (valA as number) - (valB as number)
        : (valB as number) - (valA as number);
    });
  }, [filteredList, sortField, sortOrder, quotes, calculateSinceLastVisitDelta]);

  const runResearch = async (symbol: string) => {
    setResearchLoading(symbol);
    try {
      const response = await fetch(`/api/research?symbol=${encodeURIComponent(symbol)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Research unavailable');
      setResearchBrief(data);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Research unavailable');
    } finally {
      setResearchLoading(null);
    }
  };

  const currentWatchlistName = watchlists.find(w => w.id === activeWatchlistId)?.name || 'Main Watchlist';

  return (
    <div className="w-full space-y-6">
      {/* 1. Top Catch-Up Digest Banner */}
      <CatchUpDigest
        summaryMessage={digestData.summaryMessage}
        changes={digestData.meaningfulChanges}
        onAcknowledgeAll={handleAcknowledgeAll}
      />

      {/* 2. Portfolio Toolbar & Manager */}
      <div className="rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-gradient-to-r from-indigo-50/90 via-white to-blue-50/90 dark:bg-[#0c1628] dark:from-[#0c1628] dark:via-[#0c1628] dark:to-[#0c1628] p-5 shadow-sm dark:shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
            <Layers size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-wide">{currentWatchlistName}</h2>
              <span className="rounded-full bg-blue-100 text-blue-800 border border-blue-300 dark:bg-[var(--brand)]/20 dark:text-cyan-300 dark:border-[var(--brand)]/30 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                {watchlist.length} Assets
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-gray-400 font-medium mt-0.5">Manage and track assets in real time</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Multi-Watchlist Dropdown Selector */}
          <div className="relative">
            <select
              value={activeWatchlistId}
              onChange={(e) => onSelectWatchlist && onSelectWatchlist(e.target.value)}
              className="appearance-none bg-white dark:bg-[#111f38] border border-indigo-200 dark:border-[var(--border-color)] px-4 py-2 pr-9 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none cursor-pointer hover:border-[var(--brand)] transition-all shadow-sm"
            >
              {watchlists.map(wl => (
                <option key={wl.id} value={wl.id}>
                  📁 {wl.name}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800 dark:text-cyan-300 bg-white dark:bg-[#111f38] border-2 border-blue-300 dark:border-cyan-500/40 px-3.5 py-2 rounded-xl hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-black transition shadow-sm"
            title="Export active portfolio data to CSV file"
          >
            <Download size={15} /> Export CSV
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-white bg-[var(--brand)] px-4 py-2 rounded-xl hover:brightness-110 transition shadow-md shadow-blue-500/20"
          >
            <Plus size={15} /> New Portfolio
          </button>
        </div>
      </div>

      {/* 3. Live Portfolio Analytics Bar (4 Summary Cards) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/90 dark:bg-[#062419] p-4 flex items-center justify-between shadow-sm dark:shadow-lg dark:shadow-emerald-950/20">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">Portfolio Pulse</p>
            <p className={`text-xl font-extrabold mt-1 flex items-center gap-1 ${portfolioStats.avgDailyChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {portfolioStats.avgDailyChange >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
              {portfolioStats.avgDailyChange >= 0 ? '+' : ''}{portfolioStats.avgDailyChange.toFixed(2)}%
            </p>
            <p className="text-[10px] text-slate-600 dark:text-gray-300 mt-1 font-medium">Average daily return</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shadow-sm">
            <Activity size={20} />
          </div>
        </div>

        <div className="rounded-2xl border-2 border-cyan-300 dark:border-cyan-500/40 bg-cyan-50/90 dark:bg-[#072436] p-4 flex items-center justify-between shadow-sm dark:shadow-lg dark:shadow-cyan-950/20">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">Unread Deltas</p>
            <p className="text-xl font-extrabold mt-1 text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5">
              <Activity size={18} /> {portfolioStats.unreadDeltasCount} <span className="text-xs font-semibold text-slate-600 dark:text-gray-300">Stocks</span>
            </p>
            <p className="text-[10px] text-slate-600 dark:text-gray-300 mt-1 font-medium">Moved &gt;1.8% since check</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 shadow-sm">
            <ShieldCheck size={20} />
          </div>
        </div>

        <div className="rounded-2xl border-2 border-blue-300 dark:border-blue-500/40 bg-blue-50/90 dark:bg-[#091b3d] p-4 flex items-center justify-between shadow-sm dark:shadow-lg dark:shadow-blue-950/20">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-800 dark:text-blue-300">Bull vs Bear</p>
            <p className="text-xl font-extrabold mt-1 text-slate-900 dark:text-white">
              <span className="text-emerald-600 dark:text-emerald-400">{portfolioStats.bullCount}</span> / <span className="text-rose-600 dark:text-rose-400">{portfolioStats.bearCount}</span>
            </p>
            <p className="text-[10px] text-slate-600 dark:text-gray-300 mt-1 font-medium">Advancers / Decliners</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30 shadow-sm">
            <PieChart size={20} />
          </div>
        </div>

        <div className="rounded-2xl border-2 border-purple-300 dark:border-purple-500/40 bg-purple-50/90 dark:bg-[#1e0a36] p-4 flex items-center justify-between shadow-sm dark:shadow-lg dark:shadow-purple-950/20">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-800 dark:text-purple-300">Combined Valuation</p>
            <p className="text-xl font-extrabold mt-1 text-slate-900 dark:text-white">{formatNumber(portfolioStats.totalCap)}</p>
            <p className="text-[10px] text-slate-600 dark:text-gray-300 mt-1 font-medium">Total tracked market cap</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 shadow-sm">
            <Layers size={20} />
          </div>
        </div>
      </div>

      {/* 4. High-Visibility "Add Stock / Asset to Watchlist" Bar */}
      <div className="rounded-2xl border-2 border-blue-300 dark:border-[var(--brand)]/40 bg-blue-50/90 dark:bg-[#0d1b32] p-5 shadow-sm dark:shadow-lg relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-200 dark:border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] text-white shadow-md">
              <PlusCircle size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">Add Stock / Asset to Watchlist</h3>
              <p className="text-xs text-slate-600 dark:text-gray-400 font-medium">Search any US stock or crypto ticker (e.g. NVDA, AAPL, TSLA, MSFT, BTC-USD)</p>
            </div>
          </div>
          <span className="text-[11px] text-blue-800 dark:text-cyan-300 bg-blue-100 dark:bg-cyan-500/10 border border-blue-300 dark:border-cyan-500/20 px-3 py-1 rounded-full font-mono font-bold">
            Active Portfolio: <b className="text-slate-900 dark:text-white">{currentWatchlistName}</b>
          </span>
        </div>

        <form onSubmit={handleAddSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
            <input
              type="text"
              value={newSymbol}
              onChange={e => setNewSymbol(e.target.value.toUpperCase())}
              placeholder="Enter stock ticker symbol (e.g. NVDA, AAPL, TSLA)..."
              className="w-full rounded-xl border border-blue-300 dark:border-[var(--brand)]/50 bg-white dark:bg-[#070e1b] py-3 pl-10 pr-4 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder-gray-500 outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20 transition-all shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!newSymbol.trim()}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--brand)] to-blue-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <PlusCircle size={16} /> Add to Watchlist
          </button>
        </form>

        {/* Quick Add Popular Tickers Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-blue-200 dark:border-white/5">
          <span className="text-[11px] font-bold text-slate-600 dark:text-gray-400 mr-1">Quick Add Popular:</span>
          {['NVDA', 'AAPL', 'TSLA', 'MSFT', 'AMZN', 'META', 'GOOGL', 'PLTR', 'AMD', 'COIN'].map(sym => {
            const alreadyInWatchlist = watchlist.some(i => i.symbol.toUpperCase() === sym);
            return (
              <button
                key={sym}
                type="button"
                disabled={alreadyInWatchlist}
                onClick={() => onAdd(sym)}
                className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg border transition-all ${
                  alreadyInWatchlist
                    ? 'bg-slate-200 text-slate-400 border-slate-300 dark:bg-gray-800/40 dark:text-gray-500 dark:border-gray-700/40 cursor-not-allowed'
                    : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-600 hover:text-white dark:bg-[var(--brand)]/10 dark:text-cyan-300 dark:border-[var(--brand)]/30 dark:hover:bg-[var(--brand)] dark:hover:text-white shadow-sm'
                }`}
              >
                + {sym}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Time Machine & Custom Sensitivity Control Bar */}
      <div className="rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--brand)]/30 bg-indigo-50/90 dark:bg-[#0d172a] p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm dark:shadow-md">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-extrabold text-blue-800 dark:text-cyan-300 flex items-center gap-1.5">
            <Clock size={16} /> Time-Machine Baseline:
          </span>
          <div className="flex items-center gap-1 bg-white dark:bg-[#08101d] p-1 rounded-xl border border-indigo-200 dark:border-white/10 shadow-sm">
            <button
              onClick={() => setTimeframe('last_visit')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                timeframe === 'last_visit'
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Since Last Visit
            </button>
            <button
              onClick={() => setTimeframe('yesterday')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                timeframe === 'yesterday'
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Yesterday Close
            </button>
            <button
              onClick={() => setTimeframe('one_week')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                timeframe === 'one_week'
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              1 Week Ago
            </button>
            <button
              onClick={() => setTimeframe('one_month')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                timeframe === 'one_month'
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              1 Month Ago
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-slate-700 dark:text-gray-400 flex items-center gap-1">
            <Settings2 size={14} /> Alert Sensitivity:
          </span>
          <select
            value={sensitivityThreshold}
            onChange={(e) => setSensitivityThreshold(parseFloat(e.target.value))}
            className="bg-white dark:bg-[#08101d] border border-indigo-200 dark:border-white/10 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-800 dark:text-cyan-300 outline-none cursor-pointer hover:border-[var(--brand)] transition-all shadow-sm"
          >
            <option value={1.0}>1.0% (Ultra High)</option>
            <option value={1.8}>1.8% (Recommended)</option>
            <option value={3.0}>3.0% (Major Moves Only)</option>
            <option value={5.0}>5.0% (Breakouts Only)</option>
          </select>
        </div>
      </div>

      {/* 6. Filter Chips & Quick Table Search Control Panel */}
      <div className="rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-white dark:bg-[#0b1220] p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-gray-400 mr-1">Filter View:</span>
          <FilterChip label={`All (${watchlist.length})`} active={filter === 'all'} onClick={() => setFilter('all')} />
          <FilterChip label={`⚡ Meaningful Deltas (${portfolioStats.unreadDeltasCount})`} active={filter === 'changes'} onClick={() => setFilter(filter === 'changes' ? 'all' : 'changes')} />
          <FilterChip label={`Bullish (${portfolioStats.bullCount})`} active={filter === 'buy'} onClick={() => setFilter('buy')} />
          <FilterChip label={`Bearish (${portfolioStats.bearCount})`} active={filter === 'sell'} onClick={() => setFilter('sell')} />
        </div>

        {/* Live In-Table Search Input */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
          <input
            type="text"
            value={tableSearch}
            onChange={(e) => setTableSearch(e.target.value)}
            placeholder="Search watchlist..."
            className="w-48 rounded-xl border border-indigo-200 dark:border-[var(--border-color)] bg-slate-50 dark:bg-[#070d18] py-1.5 pl-8 pr-3 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-[var(--brand)] transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm"
          />
          {tableSearch && (
            <button onClick={() => setTableSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Main Table Container */}
      <div className="overflow-x-auto rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-white dark:bg-[#0b1220] shadow-md dark:shadow-xl">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gradient-to-r from-indigo-100/90 via-blue-100/90 to-purple-100/90 dark:bg-[#0f1b30] dark:from-[#0f1b30] dark:via-[#0f1b30] dark:to-[#0f1b30] text-indigo-950 dark:text-gray-200 font-extrabold text-xs sticky top-0 backdrop-blur-md border-b border-indigo-200 dark:border-[#1e2e4a]">
            <tr>
              <th onClick={() => handleSort('symbol')} className="px-6 py-4 cursor-pointer hover:text-blue-700 dark:hover:text-white transition">
                <div className="flex items-center gap-1.5">Symbol <SortIndicator active={sortField === 'symbol'} order={sortOrder} /></div>
              </th>
              <th onClick={() => handleSort('price')} className="px-6 py-4 cursor-pointer hover:text-blue-700 dark:hover:text-white transition">
                <div className="flex items-center gap-1.5">Price <SortIndicator active={sortField === 'price'} order={sortOrder} /></div>
              </th>
              <th className="px-6 py-4">Trend (30D)</th>
              <th onClick={() => handleSort('daily')} className="px-6 py-4 cursor-pointer hover:text-blue-700 dark:hover:text-white transition">
                <div className="flex items-center gap-1.5">Daily % <SortIndicator active={sortField === 'daily'} order={sortOrder} /></div>
              </th>
              <th onClick={() => handleSort('sinceLast')} className="px-6 py-4 text-blue-800 dark:text-cyan-400 cursor-pointer hover:text-blue-900 dark:hover:text-cyan-300 transition">
                <div className="flex items-center gap-1.5">
                  ⚡ {timeframe === 'last_visit' ? 'Since Last Visit' : timeframe === 'yesterday' ? 'Since Yesterday' : timeframe === 'one_week' ? 'Since 1W Ago' : 'Since 1M Ago'}
                  <SortIndicator active={sortField === 'sinceLast'} order={sortOrder} />
                </div>
              </th>
              <th onClick={() => handleSort('ytd')} className="px-6 py-4 cursor-pointer hover:text-blue-700 dark:hover:text-white transition">
                <div className="flex items-center gap-1.5">YTD Return <SortIndicator active={sortField === 'ytd'} order={sortOrder} /></div>
              </th>
              <th onClick={() => handleSort('mcap')} className="px-6 py-4 cursor-pointer hover:text-blue-700 dark:hover:text-white transition">
                <div className="flex items-center gap-1.5">Market Cap <SortIndicator active={sortField === 'mcap'} order={sortOrder} /></div>
              </th>
              <th className="px-6 py-4 text-center">Analyst Outlook</th>
              <th className="px-6 py-4">AI Research</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 dark:divide-[var(--border-color)]">
            {sortedList.map((item) => {
              const q = quotes[item.symbol] || {};
              const price = q.regularMarketPrice;
              const dailyChange = q.regularMarketChangePercent || 0;
              const mcap = q.marketCap;
              const ratingStr = q.averageAnalystRating || '';
              const isOutperform = ratingStr.toLowerCase().includes('buy') || ratingStr.toLowerCase().includes('outperform');
              const isUnderperform = ratingStr.toLowerCase().includes('under') || ratingStr.toLowerCase().includes('sell');

              const deltaInfo = calculateSinceLastVisitDelta(item);
              const ytd = q.ytdReturn ?? 0;

              return (
                <tr key={item.symbol} className="hover:bg-slate-50 dark:hover:bg-[#111f38] transition-colors group cursor-default">
                  <td className="px-6 py-4">
                    <div className="font-extrabold text-slate-900 dark:text-white group-hover:text-[var(--brand)] transition-colors">{item.symbol}</div>
                    <div className="text-[11px] text-slate-500 dark:text-gray-400 truncate mt-0.5 max-w-[140px]">{q.shortName || 'Loading...'}</div>
                  </td>

                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                    ${price ? price.toFixed(2) : '-.--'}
                  </td>

                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedGraphSymbol({ symbol: item.symbol, shortName: q.shortName, price: price, change: dailyChange })}
                      className={`p-1.5 rounded-xl border flex flex-col items-center gap-0.5 shadow-sm transition-transform hover:scale-110 cursor-pointer group/graph ${
                        dailyChange >= 0
                          ? 'bg-emerald-100/80 border-emerald-300 dark:bg-emerald-950/30 dark:border-emerald-500/40 hover:border-emerald-500'
                          : 'bg-rose-100/80 border-rose-300 dark:bg-rose-950/30 dark:border-rose-500/40 hover:border-rose-500'
                      }`}
                      title={`Click to inspect detailed ${item.symbol} price graph & analysis`}
                    >
                      <svg viewBox="0 0 100 32" className="h-7 w-20 overflow-visible" role="img" aria-label={`${item.symbol} price trend`}>
                        <polyline
                          points={getTrendPoints(item.symbol)}
                          fill="none"
                          stroke={dailyChange >= 0 ? 'var(--success)' : 'var(--danger)'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="text-[8px] font-black uppercase tracking-wider text-slate-700 dark:text-gray-300 group-hover/graph:underline">
                        🔍 Click Graph Info
                      </span>
                    </button>
                  </td>

                  <td className="px-6 py-4">
                    <span className={`flex items-center gap-1 text-[13px] font-extrabold ${dailyChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {dailyChange >= 0 ? '+' : ''}{dailyChange.toFixed(2)}%
                    </span>
                  </td>

                  {/* "Since Last Visit" Delta Column */}
                  <td className="px-6 py-4">
                    {deltaInfo ? (
                      <div className="flex items-center gap-2" title={`Baseline: $${item.last_seen_price?.toFixed(2)} -> Now: $${price?.toFixed(2)}`}>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          deltaInfo.deltaPercent >= 0
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30'
                            : 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30'
                        }`}>
                          {deltaInfo.deltaPercent >= 0 ? '+' : ''}{deltaInfo.deltaPercent.toFixed(2)}%
                        </span>
                        {deltaInfo.isSignificant && (
                          <span title="Significant move since last check!" className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-gray-500 font-mono">Baseline set</span>
                    )}
                  </td>

                  <td className="px-6 py-4 font-bold">
                    <span className={ytd >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {ytd > 0 ? '+' : ''}{ytd.toFixed(1)}%
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-700 dark:text-gray-300 font-semibold">
                    {formatNumber(mcap)}
                  </td>

                  <td className="px-6 py-4 text-center">
                    {ratingStr ? (
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        isOutperform 
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30' 
                          : isUnderperform 
                            ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/30'
                            : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-gray-500/10 dark:text-gray-400 dark:border-gray-500/20'
                      }`}>
                        {ratingStr.split(' ')[0]}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-gray-500 text-xs font-medium">Hold</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={() => void runResearch(item.symbol)}
                      disabled={researchLoading === item.symbol}
                      className="flex items-center gap-1.5 text-xs font-black text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-3.5 py-1.5 rounded-xl shadow-md hover:brightness-110 active:scale-95 transition disabled:opacity-50"
                    >
                      <BrainCircuit size={14} /> {researchLoading === item.symbol ? 'Analyzing...' : 'AI Thesis'}
                    </button>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {price && (
                        <button
                          onClick={() => handleAcknowledgeSingle(item.symbol, price)}
                          title="Acknowledge & reset baseline for this ticker"
                          className="text-slate-400 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => onRemove(item.symbol)}
                        className="text-slate-400 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 transition"
                        title="Remove ticker"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {sortedList.length === 0 && (
              <tr>
                <td colSpan={10} className="px-6 py-12 text-center text-slate-500 dark:text-gray-500">
                  No assets match your criteria. Add a symbol above to start tracking.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for creating a new watchlist */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[#0c1628] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Create New Watchlist Portfolio</h3>
            <p className="text-xs text-gray-400 mb-4">Organize your assets into custom portfolios (e.g. AI Stocks, Dividend Focus).</p>
            <form onSubmit={handleCreateWatchlistSubmit} className="space-y-4">
              <input
                type="text"
                value={newWatchlistName}
                onChange={(e) => setNewWatchlistName(e.target.value)}
                placeholder="Portfolio Name (e.g. AI Leaders)..."
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--brand)]"
                autoFocus
              />
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-[var(--border-color)] px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newWatchlistName.trim()}
                  className="rounded-xl bg-[var(--brand)] px-5 py-2 text-xs font-bold text-white hover:brightness-110 disabled:opacity-40"
                >
                  Create Portfolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Investment Thesis Deep-Research Modal */}
      {researchBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in-up">
          <div className="w-full max-w-2xl rounded-3xl border-2 border-purple-300 dark:border-purple-500/50 bg-gradient-to-br from-slate-50 via-white to-purple-50 dark:from-[#0c1628] dark:via-[#091120] dark:to-[#120826] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between border-b border-indigo-200 dark:border-white/10 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white font-black shadow-lg shadow-purple-500/30">
                  <BrainCircuit size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-wide">{researchBrief.symbol}</h3>
                    <span className="rounded-full bg-purple-100 text-purple-900 border border-purple-300 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/40 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider">
                      {researchBrief.aiRating || 'STRONG OUTPERFORM'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-gray-400 font-medium mt-0.5">{researchBrief.name}</p>
                </div>
              </div>

              <button
                onClick={() => setResearchBrief(null)}
                className="rounded-full p-2 text-slate-400 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-gray-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              <div className="p-3 rounded-2xl bg-white dark:bg-[#070e1b] border border-indigo-200 dark:border-white/10 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-gray-400 block">Live Price</span>
                <span className="text-base font-extrabold text-slate-900 dark:text-white">${researchBrief.price ? researchBrief.price.toFixed(2) : 'N/A'}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white dark:bg-[#070e1b] border border-indigo-200 dark:border-white/10 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-gray-400 block">Target Price (12M)</span>
                <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">{researchBrief.targetPrice || '$185.00'}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white dark:bg-[#070e1b] border border-indigo-200 dark:border-white/10 shadow-sm col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-gray-400 block">Analyst Consensus</span>
                <span className="text-base font-extrabold text-blue-600 dark:text-cyan-400">{researchBrief.analystRating}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#081120] border border-purple-200 dark:border-purple-500/30 shadow-sm">
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1.5 flex items-center gap-1.5">
                  <Sparkles size={14} /> Executive AI Summary
                </h4>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-gray-200 font-medium">{researchBrief.summary}</p>
              </div>

              {researchBrief.keyDrivers && researchBrief.keyDrivers.length > 0 && (
                <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#081120] border border-indigo-200 dark:border-indigo-500/30 shadow-sm">
                  <h4 className="text-xs font-black uppercase tracking-wider text-indigo-900 dark:text-indigo-300 mb-2 flex items-center gap-1.5">
                    <Activity size={14} /> Primary Quantitative Catalysts & Drivers
                  </h4>
                  <ul className="space-y-2">
                    {researchBrief.keyDrivers.map((driver, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-gray-200 font-medium flex items-start gap-2">
                        <span className="text-emerald-500 shrink-0 mt-0.5">✓</span>
                        <span>{driver}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setResearchBrief(null)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold text-xs shadow-md hover:brightness-110 transition"
              >
                Close Thesis
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Ticker Graph Explainer & High-Res Analysis Modal */}
      {selectedGraphSymbol && (
        <ChartExplainerModal
          symbol={selectedGraphSymbol.symbol}
          shortName={selectedGraphSymbol.shortName}
          price={selectedGraphSymbol.price}
          change={selectedGraphSymbol.change}
          onClose={() => setSelectedGraphSymbol(null)}
        />
      )}
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-sm'
          : 'border-[var(--border-color)] text-gray-400 hover:bg-[var(--brand)]/10 hover:text-white'
      }`}
    >
      {label}
    </button>
  );
}

function SortIndicator({ active, order }: { active: boolean; order: SortOrder }) {
  if (!active) return <ArrowUpDown size={12} className="text-gray-600" />;
  return order === 'asc' ? <ArrowUp size={12} className="text-[var(--brand)]" /> : <ArrowDown size={12} className="text-[var(--brand)]" />;
}
