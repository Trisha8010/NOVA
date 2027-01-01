'use client';

import { useState, useEffect, useCallback } from 'react';
import AdvancedWatchlistTable, { WatchlistItem, WatchlistMeta } from '@/components/AdvancedWatchlistTable';
import WorkspaceViews from '@/components/WorkspaceViews';
import { Loader2 } from 'lucide-react';
import { toast } from '@/components/Toaster';

interface Quote {
  symbol: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  marketCap?: number;
  shortName?: string;
  averageAnalystRating?: string;
  ytdReturn?: number;
  volumeRatio?: number;
}

type View = 'home' | 'watchlist' | 'market-intelligence' | 'market-movers' | 'stock-picker' | 'smart-signals' | 'smart-money';
const validViews: View[] = ['home', 'watchlist', 'market-intelligence', 'market-movers', 'stock-picker', 'smart-signals', 'smart-money'];

function getInitialView(): View {
  if (typeof window !== 'undefined') {
    const hashView = window.location.hash.slice(1) as View;
    if (validViews.includes(hashView)) return hashView;
  }
  return 'watchlist';
}

export default function Dashboard() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watchlists, setWatchlists] = useState<WatchlistMeta[]>([{ id: 'default', name: 'Main Watchlist' }]);
  const [activeWatchlistId, setActiveWatchlistId] = useState<string>('default');
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>(getInitialView);

  const fetchQuotes = useCallback(async (symbols: string[]) => {
    if (symbols.length === 0) return;
    try {
      const res = await fetch(`/api/quotes?symbols=${symbols.join(',')}`);
      const data = await res.json();
      if (data.quotes) {
        setQuotes(prev => ({ ...prev, ...data.quotes }));
      }
    } catch (err) {
      console.error('Failed to fetch quotes', err);
    }
  }, []);

  const fetchWatchlist = useCallback(async (targetWatchlistId?: string) => {
    try {
      const idToFetch = targetWatchlistId || activeWatchlistId;
      const res = await fetch(`/api/watchlist?watchlistId=${idToFetch}`);
      const data = await res.json();
      
      if (Array.isArray(data.watchlists)) {
        setWatchlists(data.watchlists);
      }
      if (data.activeWatchlistId) {
        setActiveWatchlistId(data.activeWatchlistId);
      }
      if (Array.isArray(data.items)) {
        setWatchlist(data.items);
        if (data.items.length > 0) {
          await fetchQuotes(data.items.map((item: WatchlistItem) => item.symbol));
        } else {
          setQuotes({});
        }
      } else {
        setWatchlist([]);
        setQuotes({});
      }
    } catch (err) {
      console.error('Failed to fetch watchlist', err);
      setWatchlist([]);
      setQuotes({});
    } finally {
      setLoading(false);
    }
  }, [activeWatchlistId, fetchQuotes]);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void fetchWatchlist(), 0);
    const refreshWatchlist = () => void fetchWatchlist();
    window.addEventListener('nova-auth-state', refreshWatchlist);
    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener('nova-auth-state', refreshWatchlist);
    };
  }, [fetchWatchlist]);

  useEffect(() => {
    const readHash = () => {
      const hashView = window.location.hash.slice(1) as View;
      if (validViews.includes(hashView)) setView(hashView);
    };
    const navigate = (event: Event) => {
      const nextView = (event as CustomEvent<string>).detail;
      if (validViews.includes(nextView as View)) {
        setView(nextView as View);
      }
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    window.addEventListener('nova-navigation', navigate);
    return () => {
      window.removeEventListener('hashchange', readHash);
      window.removeEventListener('nova-navigation', navigate);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (watchlist.length > 0) {
        void fetchQuotes(watchlist.map(item => item.symbol));
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [fetchQuotes, watchlist]);

  const handleSelectWatchlist = async (id: string) => {
    setActiveWatchlistId(id);
    await fetchWatchlist(id);
  };

  const handleCreateWatchlist = async (name: string) => {
    try {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_watchlist', name })
      });
      const data = await res.json();
      if (res.ok && data.watchlist) {
        toast(`Created watchlist "${name}"`);
        await fetchWatchlist(data.watchlist.id);
      } else {
        toast(data.error || 'Failed to create watchlist');
      }
    } catch {
      toast('Failed to create watchlist');
    }
  };

  const handleAddSymbol = async (symbol: string) => {
    try {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, watchlistId: activeWatchlistId })
      });
      if (res.ok) {
         toast(`Added ${symbol.toUpperCase()} to watchlist`);
         await fetchWatchlist(activeWatchlistId);
      } else {
         const data = await res.json();
         toast(data.error || 'Failed to add symbol');
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Failed to add symbol');
    }
  };

  const handleRemoveSymbol = async (symbol: string) => {
    try {
      await fetch(`/api/watchlist?symbol=${symbol}&watchlistId=${activeWatchlistId}`, { method: 'DELETE' });
      setWatchlist(prev => prev.filter(i => i.symbol !== symbol));
      toast(`Removed ${symbol}`);
    } catch (err) {
      console.error('Failed to remove symbol', err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center bg-[var(--background)]">
        <Loader2 className="animate-spin text-[var(--brand)]" size={48} />
      </div>
    );
  }

  if (view !== 'watchlist') {
    return <WorkspaceViews view={view} onAdd={handleAddSymbol} />;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] p-6 md:p-8 xl:p-12 w-full max-w-[1600px] mx-auto flex flex-col gap-8 bg-transparent">
      <div className="animate-fade-in-up">
        <div className="glass-panel rounded-2xl p-6 group overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand)]/5 to-[var(--ai-glow)] opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10" />
          <AdvancedWatchlistTable
            watchlist={watchlist}
            quotes={quotes}
            watchlists={watchlists}
            activeWatchlistId={activeWatchlistId}
            onSelectWatchlist={handleSelectWatchlist}
            onCreateWatchlist={handleCreateWatchlist}
            onRemove={handleRemoveSymbol}
            onAdd={handleAddSymbol}
            onRefreshWatchlist={() => void fetchWatchlist(activeWatchlistId)}
          />
        </div>
      </div>
    </main>
  );
}
