import React from 'react';
import { ArrowRight, BarChart3, Search, TrendingUp } from 'lucide-react';

interface Props {
  onAddFirstSymbol: (symbol: string) => void;
}

export default function CreateWatchlistFlow({ onAddFirstSymbol }: Props) {
  const [symbol, setSymbol] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (symbol.trim()) {
      onAddFirstSymbol(symbol.trim());
    }
  };

  return (
    <div className="w-full animate-fade-in-up">
      <div className="mb-5 flex items-end justify-between border-b border-[var(--border-color)] pb-4">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--brand)]">Monitor</p><h1 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">Watchlist</h1><p className="mt-1 text-xs text-gray-500">Create a workspace to track the names that matter.</p></div>
        <span className="hidden text-[11px] text-gray-500 md:block">MARKET OVERVIEW <span className="ml-2 text-[var(--success)]">● LIVE</span></span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="border border-[var(--border-color)] bg-[#0b1220] p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4"><div className="flex items-center gap-2 text-sm font-semibold"><TrendingUp size={16} className="text-[var(--brand)]" /> Market monitor</div><span className="text-[10px] uppercase tracking-wider text-gray-500">Top volume</span></div>
          <div className="mt-4 border-b border-[var(--border-color)] pb-4"><div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-gray-500"><span>Market breadth</span><span className="text-[var(--success)]">+0.74%</span></div><svg viewBox="0 0 520 92" className="h-24 w-full" role="img" aria-label="Market breadth trend chart" preserveAspectRatio="none"><path d="M0 76H520M0 46H520M0 16H520" stroke="var(--border-color)" strokeWidth="1" /><polyline points="0,69 32,62 62,68 94,50 126,56 158,43 190,48 222,29 254,38 286,27 318,34 350,20 382,31 414,15 446,24 478,10 520,18" fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><polyline points="0,69 32,62 62,68 94,50 126,56 158,43 190,48 222,29 254,38 286,27 318,34 350,20 382,31 414,15 446,24 478,10 520,18 520,92 0,92" fill="url(#market-fill)" opacity="0.18" /><defs><linearGradient id="market-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--brand)" /><stop offset="1" stopColor="var(--brand)" stopOpacity="0" /></linearGradient></defs></svg></div>
          <div className="mt-2 divide-y divide-[var(--border-color)]">
            {[['SPY','S&P 500 ETF','+0.82%'],['QQQ','Nasdaq 100 ETF','+1.14%'],['DIA','Dow Jones ETF','+0.36%'],['IWM','Russell 2000 ETF','-0.28%'],['VIX','Volatility Index','-2.05%']].map(([ticker, name, change], index) => <div key={ticker} className="grid grid-cols-[24px_1fr_auto] items-center gap-3 py-3 text-xs"><span className="text-gray-500">{index + 1}</span><span><b className="block text-[var(--foreground)]">{ticker}</b><small className="text-gray-500">{name}</small></span><span className={change.startsWith('-') ? 'text-[var(--danger)]' : 'text-[var(--success)]'}>{change}</span></div>)}
          </div>
        </section>
        <section className="border border-[var(--border-color)] bg-[#0b1220] p-5"><div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-4 text-sm font-semibold"><BarChart3 size={16} className="text-[var(--brand)]" /> Start monitoring</div><p className="mt-5 text-xs leading-5 text-gray-500">Add a ticker to build your personal market monitor. Price, trend, analyst outlook, and alerts will appear here.</p><form onSubmit={handleSubmit} className="relative mt-6"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" /><input type="text" value={symbol} onChange={e => setSymbol(e.target.value)} placeholder="Enter ticker, e.g. NVDA" className="w-full border border-[var(--border-color)] bg-[#111a2a] py-3 pl-9 pr-11 text-xs text-[var(--foreground)] outline-none focus:border-[var(--brand)]" /><button type="submit" disabled={!symbol} aria-label="Add ticker" className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[var(--brand)] p-2 text-white disabled:opacity-40"><ArrowRight size={14} /></button></form><div className="mt-6 flex flex-wrap gap-2">{['NVDA','AAPL','MSFT','TSLA'].map(item => <button key={item} onClick={() => setSymbol(item)} className="border border-[var(--border-color)] px-2.5 py-1.5 text-[10px] text-gray-500 transition hover:border-[var(--brand)] hover:text-[var(--foreground)]">{item}</button>)}</div></section>
      </div>
    </div>
  );
}
