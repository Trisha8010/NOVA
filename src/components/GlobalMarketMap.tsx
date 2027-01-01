'use client';

import { useState, useEffect, useRef } from 'react';
import { Globe, ArrowUp, ArrowDown, Sparkles, X, Info } from 'lucide-react';
import { toast } from '@/components/Toaster';

export type RegionDetail = {
  id: string;
  name: string;
  flag: string;
  hub: string;
  sentiment: string;
  sentimentScore: number;
  marketCap: string;
  dailyDelta: number;
  sectors: Array<{ name: string; percentage: number; color: string }>;
  representation: string;
  macroDriver: string;
  assets: Array<{ symbol: string; name: string; sector: string; price: number; change: number }>;
  accentBorder: string;
  badgeBg: string;
};

export const regionsData: RegionDetail[] = [
  {
    id: 'north-america',
    name: 'North America Hub',
    flag: '🇺🇸',
    hub: 'Silicon Valley & Wall St',
    sentiment: 'Strong Bullish',
    sentimentScore: 86,
    marketCap: '$42.8 Trillion',
    dailyDelta: 1.84,
    accentBorder: 'border-emerald-300 dark:border-emerald-500/40',
    badgeBg: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-300',
    sectors: [
      { name: 'AI & GPU Hardware', percentage: 45, color: 'bg-emerald-500' },
      { name: 'Cloud SaaS', percentage: 25, color: 'bg-teal-500' },
      { name: 'Consumer Tech', percentage: 20, color: 'bg-cyan-500' },
      { name: 'Electric Vehicles', percentage: 10, color: 'bg-indigo-500' },
    ],
    representation: 'North America represents 60%+ of global equity capitalization, dominating generative AI hardware, enterprise cloud infrastructure, hyper-scaler data centers, and high-growth digital platforms.',
    macroDriver: 'Enterprise Blackwell B200 GPU shipments ramping faster than expectations. Fed interest rate pause expectations supporting tech valuation multiples.',
    assets: [
      { symbol: 'NVDA', name: 'NVIDIA Corp', sector: 'AI Semiconductor', price: 128.50, change: 3.42 },
      { symbol: 'AAPL', name: 'Apple Inc', sector: 'Consumer Electronics', price: 224.30, change: 1.15 },
      { symbol: 'MSFT', name: 'Microsoft Corp', sector: 'Cloud & Enterprise AI', price: 415.80, change: 0.94 },
      { symbol: 'TSLA', name: 'Tesla Inc', sector: 'Automotive & AI', price: 214.20, change: 4.85 },
      { symbol: 'AMZN', name: 'Amazon.com Inc', sector: 'E-Commerce & AWS', price: 178.60, change: 1.62 },
      { symbol: 'PLTR', name: 'Palantir Tech', sector: 'Big Data & Defense AI', price: 32.40, change: 5.12 },
    ],
  },
  {
    id: 'europe',
    name: 'Europe & UK Hub',
    flag: '🇪🇺',
    hub: 'Amsterdam, Frankfurt & London',
    sentiment: 'Bullish',
    sentimentScore: 74,
    marketCap: '$11.4 Trillion',
    dailyDelta: 0.92,
    accentBorder: 'border-blue-300 dark:border-blue-500/40',
    badgeBg: 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-300',
    sectors: [
      { name: 'EUV Semiconductor Lithography', percentage: 35, color: 'bg-blue-500' },
      { name: 'Pharma & Biotech', percentage: 30, color: 'bg-indigo-500' },
      { name: 'Industrial Automation', percentage: 20, color: 'bg-sky-500' },
      { name: 'Luxury Goods', percentage: 15, color: 'bg-purple-500' },
    ],
    representation: 'Europe represents critical single-source supply chain bottlenecks in advanced semiconductor lithography (ASML) and global metabolic pharma leaders (Novo Nordisk).',
    macroDriver: 'ECB rate cuts expanding industrial liquidity and European semiconductor export volume to Asian foundries.',
    assets: [
      { symbol: 'ASML', name: 'ASML Holding NV', sector: 'EUV Semiconductor Lithography', price: 840.10, change: 2.18 },
      { symbol: 'SAP', name: 'SAP SE', sector: 'Enterprise ERP Software', price: 212.50, change: 1.40 },
      { symbol: 'ARM', name: 'Arm Holdings', sector: 'CPU Architecture IP', price: 132.80, change: 3.85 },
      { symbol: 'NVO', name: 'Novo Nordisk A/S', sector: 'Pharma & GLP-1', price: 134.20, change: 0.85 },
      { symbol: 'AZN', name: 'AstraZeneca PLC', sector: 'Oncology Biotech', price: 78.90, change: -0.42 },
    ],
  },
  {
    id: 'asia-pacific',
    name: 'Asia-Pacific Hub',
    flag: '🇹🇼🇯🇵',
    hub: 'Hsinchu, Tokyo & Shenzhen',
    sentiment: 'Bullish',
    sentimentScore: 78,
    marketCap: '$14.6 Trillion',
    dailyDelta: 2.10,
    accentBorder: 'border-purple-300 dark:border-purple-500/40',
    badgeBg: 'bg-purple-100 text-purple-900 dark:bg-purple-500/20 dark:text-purple-300',
    sectors: [
      { name: 'Wafer Foundry Manufacturing', percentage: 50, color: 'bg-purple-500' },
      { name: 'Robotics & Image Sensors', percentage: 25, color: 'bg-fuchsia-500' },
      { name: 'E-Commerce Platforms', percentage: 15, color: 'bg-pink-500' },
      { name: 'Automotive & Memory', percentage: 10, color: 'bg-rose-500' },
    ],
    representation: 'Asia-Pacific represents over 60% of the world’s microchip foundry manufacturing, precision sensor technology, and high-density memory production.',
    macroDriver: 'Record monthly wafer revenue reports from TSMC along with monetary stimulus supporting consumer hardware demand.',
    assets: [
      { symbol: 'TSM', name: 'Taiwan Semiconductor', sector: 'Pure-Play Wafer Foundry', price: 172.40, change: 3.10 },
      { symbol: 'BABA', name: 'Alibaba Group', sector: 'E-Commerce & Cloud', price: 84.50, change: 4.25 },
      { symbol: 'SONY', name: 'Sony Group Corp', sector: 'Sensors & Entertainment', price: 88.30, change: 1.05 },
      { symbol: 'TM', name: 'Toyota Motor Corp', sector: 'Automotive & Hybrid Tech', price: 194.60, change: -0.60 },
      { symbol: 'JD', name: 'JD.com Inc', sector: 'Supply Chain & E-Commerce', price: 28.90, change: 3.80 },
    ],
  },
  {
    id: 'emerging-commodities',
    name: 'Emerging Markets & Energy',
    flag: '🇧🇷🇦🇺',
    hub: 'Latin America & Commodities',
    sentiment: 'Neutral',
    sentimentScore: 62,
    marketCap: '$5.2 Trillion',
    dailyDelta: -0.45,
    accentBorder: 'border-amber-300 dark:border-amber-500/40',
    badgeBg: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
    sectors: [
      { name: 'Iron Ore & Lithium Mining', percentage: 40, color: 'bg-amber-500' },
      { name: 'Clean Energy & Oil', percentage: 30, color: 'bg-orange-500' },
      { name: 'FinTech Neobanking', percentage: 20, color: 'bg-yellow-500' },
      { name: 'Agricultural Commodities', percentage: 10, color: 'bg-lime-500' },
    ],
    representation: 'Represents the primary raw material backbone (Lithium, Copper, Crude Oil, Agricultural Grains) fueling the global green energy transition and Latin American digital banking expansion.',
    macroDriver: 'Macro energy price consolidation balanced by rapid Nubank (NU) and MercadoLibre (MELI) regional market share gains.',
    assets: [
      { symbol: 'MELI', name: 'MercadoLibre Inc', sector: 'LatAm FinTech & Retail', price: 1950.00, change: 2.30 },
      { symbol: 'VALE', name: 'Vale S.A.', sector: 'Iron Ore & Nickel Mining', price: 11.20, change: -1.15 },
      { symbol: 'PBR', name: 'Petroleo Brasileiro', sector: 'Offshore Energy & Oil', price: 14.10, change: -0.80 },
      { symbol: 'NU', name: 'Nu Holdings (Nubank)', sector: 'Digital Neobank', price: 14.80, change: 3.20 },
      { symbol: 'BHP', name: 'BHP Group Ltd', sector: 'Global Metals & Mining', price: 54.30, change: -0.35 },
    ],
  },
  {
    id: 'digital-assets',
    name: 'Digital Asset & Crypto Nodes',
    flag: '🌐',
    hub: 'Decentralized High-Beta Proxy',
    sentiment: 'Volatile',
    sentimentScore: 81,
    marketCap: '$2.4 Trillion',
    dailyDelta: 4.65,
    accentBorder: 'border-cyan-300 dark:border-cyan-500/40',
    badgeBg: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-500/20 dark:text-cyan-300',
    sectors: [
      { name: 'Exchange Trading Proxies', percentage: 40, color: 'bg-cyan-500' },
      { name: 'Bitcoin Treasury Reserve', percentage: 35, color: 'bg-teal-500' },
      { name: 'HPC Compute Miners', percentage: 25, color: 'bg-emerald-500' },
    ],
    representation: 'Represents high-beta digital asset infrastructure, regulated institutional crypto liquidity venues, and Bitcoin mining infrastructure pivoting into AI High-Performance Computing (HPC).',
    macroDriver: 'Institutional Spot ETF inflows acceleration coupled with HPC data center hosting contracts signed with tier-1 cloud providers.',
    assets: [
      { symbol: 'COIN', name: 'Coinbase Global', sector: 'Digital Asset Exchange', price: 218.40, change: 5.80 },
      { symbol: 'MSTR', name: 'MicroStrategy Inc', sector: 'Bitcoin Treasury Reserve', price: 142.10, change: 7.20 },
      { symbol: 'MARA', name: 'MARA Holdings', sector: 'HPC Compute & BTC Mining', price: 18.50, change: 6.40 },
      { symbol: 'RIOT', name: 'Riot Platforms', sector: 'Data Center Mining Infra', price: 10.80, change: 4.90 },
    ],
  },
];

export default function GlobalMarketMap({ onAdd }: { onAdd: (symbol: string) => void }) {
  const [selectedRegion, setSelectedRegion] = useState<RegionDetail | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedRegion) {
      document.body.style.overflow = 'hidden';
      if (modalRef.current) {
        modalRef.current.scrollTop = 0;
        modalRef.current.focus();
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedRegion]);

  const handleAddAll = (region: RegionDetail) => {
    region.assets.forEach(asset => onAdd(asset.symbol));
    toast(`Added all ${region.assets.length} tickers from ${region.name} to your watchlist!`);
  };

  return (
    <div className="space-y-4 my-4">
      {/* Map Header Card */}
      <div className="rounded-2xl border-2 border-indigo-200/90 dark:border-[var(--border-color)] bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/80 dark:from-[#0b1220] dark:via-[#08101c] dark:to-[#070e1c] p-5 sm:p-6 shadow-md dark:shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-indigo-100 dark:border-[var(--border-color)] pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[var(--brand)]">
              <Globe size={16} /> Interactive Market Exposure Map
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              Global Financial Hubs & Sector Exposure
            </h2>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 font-medium">
              Click any geographic hub or region card below to inspect its market representation, top holdings, sector weightings, and catalyst drivers.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold bg-white/80 dark:bg-[#060c18] px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-[var(--border-color)] shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-slate-700 dark:text-gray-300">Click Any Hub To Inspect</span>
          </div>
        </div>

        {/* Region Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {regionsData.map(region => {
            const isPositive = region.dailyDelta >= 0;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`text-left p-4 rounded-xl border-2 bg-white dark:bg-[#070e1a] hover:border-[var(--brand)] dark:hover:border-[var(--brand)] hover:scale-[1.02] active:scale-95 transition-all duration-200 shadow-sm hover:shadow-xl cursor-pointer relative group ${region.accentBorder}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{region.flag}</span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${region.badgeBg}`}>
                    {region.sentiment}
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-[var(--brand)] transition">
                  {region.name}
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium truncate mt-0.5">
                  {region.hub}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[var(--border-color)] flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500 dark:text-gray-400 text-[10px]">Avg Delta</span>
                  <span className={isPositive ? 'text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center gap-0.5' : 'text-rose-600 dark:text-rose-400 font-extrabold flex items-center gap-0.5'}>
                    {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                    {Math.abs(region.dailyDelta).toFixed(2)}%
                  </span>
                </div>

                <div className="mt-2 text-[10px] text-slate-400 dark:text-gray-500 font-semibold flex items-center justify-between">
                  <span>{region.assets.length} Assets Tracked</span>
                  <span className="text-[var(--brand)] group-hover:underline font-bold">Inspect →</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Region Click Modal / Drawer Inspector */}
      {selectedRegion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedRegion(null)}
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-3xl rounded-3xl border-2 border-indigo-300 dark:border-[var(--border-color)] bg-white dark:bg-[#070e1c] p-6 sm:p-8 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto outline-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-indigo-100 dark:border-[var(--border-color)] pb-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedRegion.flag}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {selectedRegion.name}
                    </h2>
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${selectedRegion.badgeBg}`}>
                      {selectedRegion.sentiment} ({selectedRegion.sentimentScore}/100)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">{selectedRegion.hub} • Est. Market Cap {selectedRegion.marketCap}</p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close region details modal"
                onClick={() => setSelectedRegion(null)}
                className="rounded-full border border-slate-200 dark:border-[var(--border-color)] p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#0b1220] transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* 1. What This Region Represents */}
            <div className="mb-6 rounded-2xl border border-indigo-200/80 dark:border-[var(--border-color)] bg-indigo-50/50 dark:bg-[#091324] p-4 text-xs shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--brand)] flex items-center gap-1.5 mb-1.5">
                <Info size={14} /> Global Market Representation
              </span>
              <p className="text-slate-800 dark:text-gray-200 font-medium leading-relaxed">
                {selectedRegion.representation}
              </p>
            </div>

            {/* 2. Key Catalyst & Macro Thesis */}
            <div className="mb-6 rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-[#061814] p-4 text-xs shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 mb-1.5">
                <Sparkles size={14} /> Active Macro Catalyst & Drivers
              </span>
              <p className="text-slate-800 dark:text-emerald-100 font-semibold leading-relaxed">
                {selectedRegion.macroDriver}
              </p>
            </div>

            {/* 3. Sector Distribution */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400 mb-2">
                Sector Weight Density
              </h4>
              <div className="space-y-2">
                {selectedRegion.sectors.map(sec => (
                  <div key={sec.name} className="text-xs font-bold">
                    <div className="flex items-center justify-between mb-1 text-slate-700 dark:text-gray-300">
                      <span>{sec.name}</span>
                      <span>{sec.percentage}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-gray-800 overflow-hidden">
                      <div className={`h-full ${sec.color}`} style={{ width: `${sec.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Top Tracked Assets */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                  Regional Anchor Tickers ({selectedRegion.assets.length})
                </h4>
                <button
                  type="button"
                  onClick={() => handleAddAll(selectedRegion)}
                  className="text-xs font-extrabold text-[var(--brand)] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  + Add All {selectedRegion.assets.length} to Watchlist
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[var(--border-color)] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-[#0b1424] text-slate-600 dark:text-gray-400 font-extrabold border-b border-slate-200 dark:border-[var(--border-color)]">
                    <tr>
                      <th className="px-4 py-2.5">Symbol</th>
                      <th className="px-4 py-2.5">Company Name</th>
                      <th className="px-4 py-2.5">Primary Industry</th>
                      <th className="px-4 py-2.5">Live Price</th>
                      <th className="px-4 py-2.5">Daily %</th>
                      <th className="px-4 py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[var(--border-color)] bg-white dark:bg-[#080f1e]">
                    {selectedRegion.assets.map(asset => {
                      const pos = asset.change >= 0;
                      return (
                        <tr key={asset.symbol} className="hover:bg-slate-50 dark:hover:bg-[#0c172a] transition">
                          <td className="px-4 py-3 font-extrabold text-slate-900 dark:text-white">{asset.symbol}</td>
                          <td className="px-4 py-3 font-medium text-slate-600 dark:text-gray-300">{asset.name}</td>
                          <td className="px-4 py-3 font-medium text-slate-500 dark:text-gray-400">{asset.sector}</td>
                          <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">${asset.price.toFixed(2)}</td>
                          <td className={`px-4 py-3 font-extrabold ${pos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {pos ? '+' : ''}{asset.change.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                onAdd(asset.symbol);
                                toast(`Added ${asset.symbol} to your personal watchlist!`);
                              }}
                              className="rounded-lg border border-indigo-200 dark:border-[var(--border-color)] bg-indigo-50 dark:bg-[var(--brand)]/15 text-[var(--brand)] px-2.5 py-1 font-extrabold hover:bg-[var(--brand)] hover:text-white transition shadow-sm cursor-pointer"
                            >
                              + Add
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => setSelectedRegion(null)}
                className="rounded-xl border border-slate-200 dark:border-[var(--border-color)] px-4 py-2 text-xs font-bold text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              >
                Close Inspector
              </button>
              <button
                type="button"
                onClick={() => handleAddAll(selectedRegion)}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2 text-xs font-extrabold shadow-md hover:brightness-110 active:scale-95 transition cursor-pointer"
              >
                + Add All Regional Leaders
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
