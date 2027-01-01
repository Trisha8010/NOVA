import React from 'react';
import { ArrowUpRight, ArrowDownRight, Eye, AlertTriangle } from 'lucide-react';

interface StockCardProps {
  item: { symbol: string; last_seen_price?: number };
  quote: { regularMarketPrice: number; regularMarketChangePercent: number; shortName?: string; longName?: string; _isStale?: boolean };
  onAcknowledge: (symbol: string, currentPrice: number) => void;
  onRemove: (symbol: string) => void;
}

export default function StockCard({ item, quote, onAcknowledge, onRemove }: StockCardProps) {
  if (!quote) return null;

  const currentPrice = quote.regularMarketPrice;
  const lastSeenPrice = item.last_seen_price;
  
  // Calculate Deltas
  const dailyChangePct = quote.regularMarketChangePercent;
  
  let attentionDelta = 0;
  let hasMeaningfulChange = false;

  if (lastSeenPrice) {
    attentionDelta = ((currentPrice - lastSeenPrice) / lastSeenPrice) * 100;
    if (Math.abs(attentionDelta) > 1.5) {
      hasMeaningfulChange = true;
    }
  } else {
    // If they've never seen it, it's automatically meaningful
    hasMeaningfulChange = true;
  }

  const isUp = dailyChangePct >= 0;
  
  return (
    <div className={`glass-panel rounded-xl p-5 transition-all duration-300 relative group
      ${hasMeaningfulChange ? 'attention-glow' : 'opacity-80 hover:opacity-100'}
    `}>
      {quote._isStale && (
        <div className="absolute -top-3 -right-3 bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full text-xs font-medium border border-yellow-500/20 flex items-center gap-1">
          <AlertTriangle size={12} /> Stale Data
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{item.symbol}</h2>
          <p className="text-sm text-gray-400 truncate max-w-[150px]">{quote.shortName || quote.longName || 'Unknown'}</p>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-semibold">${currentPrice?.toFixed(2)}</div>
          <div className={`flex items-center justify-end text-sm font-medium ${isUp ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
            {isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {Math.abs(dailyChangePct)?.toFixed(2)}% Today
          </div>
        </div>
      </div>

      <div className="h-[1px] w-full bg-white/10 my-4" />

      <div className="flex justify-between items-center">
        <div>
          <div className="text-xs text-gray-400 mb-1">Since Last Visit</div>
          {lastSeenPrice ? (
            <div>
              <div className="font-mono flex items-baseline gap-2 mb-2">
                <span className={`text-xl font-bold ${attentionDelta > 0 ? 'text-[var(--success)]' : attentionDelta < 0 ? 'text-[var(--danger)]' : 'text-gray-300'}`}>
                  {attentionDelta > 0 ? '+' : ''}{attentionDelta.toFixed(2)}%
                </span>
                <span className="text-xs text-gray-500">(from ${lastSeenPrice.toFixed(2)})</span>
              </div>
              
              {/* Attention Meter UI */}
              <div className="mt-1 w-full bg-white/5 h-1.5 rounded-full overflow-hidden relative">
                <div 
                  className={`absolute top-0 bottom-0 left-0 ${attentionDelta > 0 ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'} opacity-80`} 
                  style={{ width: `${Math.min(Math.abs(attentionDelta) / 1.5 * 100, 100)}%` }} 
                />
                {/* 1.5% Threshold Marker */}
                <div className="absolute top-0 bottom-0 right-[0px] w-[1px] bg-white opacity-50 z-10" />
              </div>
              <div className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider text-right">
                {hasMeaningfulChange ? 'Threshold Met' : `${(1.5 - Math.abs(attentionDelta)).toFixed(2)}% to meaningful change`}
              </div>
            </div>
          ) : (
             <div className="text-sm text-[var(--brand)] font-semibold bg-[var(--brand)]/10 px-3 py-1 rounded-full inline-block border border-[var(--brand)]/20 mt-1">
               New Tracking Target
             </div>
          )}
        </div>

        <div className="flex gap-2">
          {hasMeaningfulChange && (
            <button 
              onClick={() => onAcknowledge(item.symbol, currentPrice)}
              className="bg-[var(--brand)]/10 hover:bg-[var(--brand)]/20 text-[var(--brand)] border border-[var(--brand)]/30 rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Eye size={16} /> Mark Seen
            </button>
          )}
          <button 
            onClick={() => onRemove(item.symbol)}
            className="text-gray-500 hover:text-red-400 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Remove from watchlist"
          >
            &times;
          </button>
        </div>
      </div>
    </div>
  );
}
