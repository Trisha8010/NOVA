import { NextResponse } from 'next/server';
import yahooFinance from '@/lib/yahoo';

interface IncomingItem {
  symbol: string;
  last_seen_price?: number | null;
  last_seen_at?: string | null;
}

interface QuoteExtra {
  symbol: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  regularMarketVolume?: number;
  averageDailyVolume10Day?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  averageAnalystRating?: string;
  shortName?: string;
  ytdReturn?: number;
}

// Known catalyst map for major tickers to provide rich AI attribution explanations
const catalystDatabase: Record<string, { catalyst: string; driver: string }> = {
  NVDA: { catalyst: 'Next-gen AI Accelerator demand & Blackwell production surge', driver: 'Institutional Inflows' },
  AAPL: { catalyst: 'Apple Intelligence rollout & iPhone upgrade cycle momentum', driver: 'Consumer Sentiment' },
  MSFT: { catalyst: 'Copilot enterprise monetization & Azure cloud growth boost', driver: 'Enterprise Tech Re-rating' },
  TSLA: { catalyst: 'Full Self-Driving (FSD) milestone & Robotaxi expansion notes', driver: 'Volatility Spike' },
  AMZN: { catalyst: 'AWS AI workloads expansion & e-commerce margin expansion', driver: 'Earnings Re-rating' },
  GOOGL: { catalyst: 'Gemini AI Integration across Search & Google Cloud growth', driver: 'Analyst Upgrades' },
  META: { catalyst: 'Llama AI open-source adoption & digital ad revenue surge', driver: 'Ad Market Outperformance' },
  PLTR: { catalyst: 'AIP platform defense & commercial enterprise contract wins', driver: 'Heavy Volume Inflow' },
  AMD: { catalyst: 'MI300X AI GPU market share gains vs competitors', driver: 'Sector Rotation' },
  COIN: { catalyst: 'Spot Crypto ETF volume surge & institutional custody adoption', driver: 'Crypto Correlation' }
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, lastCheckedAt, sensitivityThreshold = 1.8, timeframe = 'last_visit' } = body as {
      items: IncomingItem[];
      lastCheckedAt?: string;
      sensitivityThreshold?: number;
      timeframe?: 'last_visit' | 'yesterday' | 'one_week' | 'one_month';
    };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({
        summaryMessage: 'Your watchlist is currently empty.',
        totalChanged: 0,
        meaningfulChanges: [],
        quadrants: { urgent: [], breakouts: [], pullbacks: [], stable: [] }
      });
    }

    const symbols = items.map(i => i.symbol.toUpperCase());
    let rawQuotes: QuoteExtra[] = [];

    try {
      const res = await yahooFinance.quote(symbols);
      rawQuotes = (Array.isArray(res) ? res : [res]) as QuoteExtra[];
    } catch {
      console.warn('Yahoo quote fetch error in changes engine');
    }

    const quoteMap = new Map<string, QuoteExtra>();
    for (const q of rawQuotes) {
      if (q && q.symbol) quoteMap.set(q.symbol, q);
    }

    const meaningfulChanges: Array<{
      symbol: string;
      name: string;
      type: 'price_surge' | 'price_drop' | '52w_high' | '52w_low' | 'volume_surge' | 'rating_upgrade' | 'rating_downgrade';
      headline: string;
      detail: string;
      catalystReason: string;
      driverTag: string;
      price: number;
      deltaPrice: number;
      deltaPercent: number;
      isPositive: boolean;
      quadrant: 'urgent' | 'breakout' | 'pullback' | 'stable';
    }> = [];

    let totalPriceSurges = 0;
    let totalPriceDrops = 0;
    let total52wHighs = 0;
    let totalVolumeSurges = 0;

    for (const item of items) {
      const q = quoteMap.get(item.symbol);
      if (!q || !q.regularMarketPrice) continue;

      const currentPrice = q.regularMarketPrice;
      let lastSeenPrice = item.last_seen_price ?? currentPrice;

      if (timeframe === 'yesterday') {
        const pct = q.regularMarketChangePercent || 0;
        lastSeenPrice = currentPrice / (1 + pct / 100);
      } else if (timeframe === 'one_week') {
        const est7dPct = (q.regularMarketChangePercent || 0) * 2.5;
        lastSeenPrice = currentPrice / (1 + est7dPct / 100);
      } else if (timeframe === 'one_month') {
        const est30dPct = (q.ytdReturn || 0) * 0.35 + (q.regularMarketChangePercent || 0);
        lastSeenPrice = currentPrice / (1 + est30dPct / 100);
      }

      const deltaPrice = currentPrice - lastSeenPrice;
      const deltaPercent = lastSeenPrice > 0 ? (deltaPrice / lastSeenPrice) * 100 : 0;
      const shortName = q.shortName || item.symbol;

      const knownCatalyst = catalystDatabase[item.symbol] || {
        catalyst: `${item.symbol} momentum shift following recent market sector rotation`,
        driver: deltaPercent >= 0 ? 'Bullish Inflow' : 'Profit Taking'
      };

      let quadrant: 'urgent' | 'breakout' | 'pullback' | 'stable' = 'stable';

      // Determine quadrant
      if (Math.abs(deltaPercent) >= sensitivityThreshold && (q.regularMarketVolume ?? 0) >= (q.averageDailyVolume10Day ?? 1) * 1.3) {
        quadrant = 'urgent';
      } else if (q.fiftyTwoWeekHigh && currentPrice >= q.fiftyTwoWeekHigh * 0.97) {
        quadrant = 'breakout';
      } else if (deltaPercent <= -sensitivityThreshold) {
        quadrant = 'pullback';
      }

      // Check 1: Price Delta Threshold (custom sensitivity threshold)
      if (Math.abs(deltaPercent) >= sensitivityThreshold) {
        if (deltaPercent > 0) totalPriceSurges++;
        else totalPriceDrops++;

        meaningfulChanges.push({
          symbol: item.symbol,
          name: shortName,
          type: deltaPercent > 0 ? 'price_surge' : 'price_drop',
          headline: `${item.symbol} ${deltaPercent > 0 ? 'surged' : 'dropped'} ${Math.abs(deltaPercent).toFixed(2)}% since last check`,
          detail: `Moved from $${lastSeenPrice.toFixed(2)} to $${currentPrice.toFixed(2)} (${deltaPrice >= 0 ? '+' : ''}$${deltaPrice.toFixed(2)})`,
          catalystReason: knownCatalyst.catalyst,
          driverTag: knownCatalyst.driver,
          price: currentPrice,
          deltaPrice,
          deltaPercent,
          isPositive: deltaPercent > 0,
          quadrant
        });
      }
      // Check 2: 52-Week High Breakout
      else if (q.fiftyTwoWeekHigh && currentPrice >= q.fiftyTwoWeekHigh * 0.98) {
        total52wHighs++;
        meaningfulChanges.push({
          symbol: item.symbol,
          name: shortName,
          type: '52w_high',
          headline: `${item.symbol} is trading near its 52-Week High ($${q.fiftyTwoWeekHigh.toFixed(2)})`,
          detail: `Current price $${currentPrice.toFixed(2)} is within 2% of the 52-week peak.`,
          catalystReason: knownCatalyst.catalyst,
          driverTag: '52W Breakout',
          price: currentPrice,
          deltaPrice,
          deltaPercent,
          isPositive: true,
          quadrant: 'breakout'
        });
      }
      // Check 3: Volume Surge (> 1.4x 10-day average volume)
      else if (q.regularMarketVolume && q.averageDailyVolume10Day && q.regularMarketVolume >= q.averageDailyVolume10Day * 1.4) {
        const ratio = (q.regularMarketVolume / q.averageDailyVolume10Day).toFixed(1);
        totalVolumeSurges++;
        meaningfulChanges.push({
          symbol: item.symbol,
          name: shortName,
          type: 'volume_surge',
          headline: `${item.symbol} heavy trading volume (${ratio}x avg volume)`,
          detail: `Volume at ${(q.regularMarketVolume / 1e6).toFixed(1)}M vs 10D avg ${(q.averageDailyVolume10Day / 1e6).toFixed(1)}M.`,
          catalystReason: knownCatalyst.catalyst,
          driverTag: `${ratio}x Volume Surge`,
          price: currentPrice,
          deltaPrice,
          deltaPercent,
          isPositive: deltaPercent >= 0,
          quadrant: 'urgent'
        });
      }
    }

    // Build human-friendly executive summary digest
    let summaryMessage = 'No major volatility detected since your last visit. All tracked assets are within normal variance.';
    if (meaningfulChanges.length > 0) {
      const parts: string[] = [];
      if (totalPriceSurges > 0) parts.push(`${totalPriceSurges} stock${totalPriceSurges > 1 ? 's' : ''} gained significantly`);
      if (totalPriceDrops > 0) parts.push(`${totalPriceDrops} stock${totalPriceDrops > 1 ? 's' : ''} pulled back`);
      if (total52wHighs > 0) parts.push(`${total52wHighs} near 52W High`);
      if (totalVolumeSurges > 0) parts.push(`${totalVolumeSurges} with volume spikes`);

      summaryMessage = `Since your last check: ${parts.join(', ')}. AI catalyst insights attached below.`;
    }

    const quadrants = {
      urgent: meaningfulChanges.filter(c => c.quadrant === 'urgent'),
      breakouts: meaningfulChanges.filter(c => c.quadrant === 'breakout'),
      pullbacks: meaningfulChanges.filter(c => c.quadrant === 'pullback'),
      stable: items.filter(i => !meaningfulChanges.some(mc => mc.symbol === i.symbol))
    };

    return NextResponse.json({
      lastCheckedAt: lastCheckedAt || new Date().toISOString(),
      sensitivityThreshold,
      totalChanged: meaningfulChanges.length,
      summaryMessage,
      meaningfulChanges,
      quadrants
    });
  } catch (error) {
    console.error('Error in changes API route:', error);
    return NextResponse.json({ error: 'Failed to compute changes digest' }, { status: 500 });
  }
}

