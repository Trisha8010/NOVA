import { NextResponse } from 'next/server';
import yahooFinance from '@/lib/yahoo';

const universe = [
  'NVDA', 'AAPL', 'MSFT', 'TSLA', 'AMZN', 'GOOGL', 'META', 'PLTR', 'AMD', 'COIN',
  'AVGO', 'NFLX', 'MSTR', 'LLY', 'COST', 'QCOM', 'SMCI', 'ARM', 'ORCL', 'UBER',
  'MU', 'INTC', 'JPM', 'V', 'WMT'
];

type ToolQuote = {
  symbol?: string;
  shortName?: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  regularMarketVolume?: number;
  averageDailyVolume10Day?: number;
  fiftyTwoWeekHigh?: number;
  marketCap?: number;
  averageAnalystRating?: string;
};

const signalDatabase: Record<string, string> = {
  NVDA: 'AI Semiconductor Surge',
  AAPL: 'iPhone Upgrade Cycle',
  MSFT: 'Cloud & Enterprise AI',
  TSLA: 'EV & Autonomous Tech',
  AMZN: 'AWS AI Acceleration',
  GOOGL: 'Gemini Cloud Growth',
  META: 'Digital Ad Monetization',
  PLTR: 'Govt & Enterprise AIP',
  AMD: 'Data Center GPU Share',
  COIN: 'Institutional Crypto Custody',
  AVGO: 'Custom ASIC Chip Orders',
  NFLX: 'Streaming Ad Tier Growth',
  MSTR: 'Bitcoin Treasury Strategy',
  LLY: 'GLP-1 Pharma Dominance',
  COST: 'Consumer Membership Inflows'
};

export async function GET(request: Request) {
  const tool = new URL(request.url).searchParams.get('tool') || 'market-movers';
  const supported = ['market-movers', 'stock-picker', 'smart-signals', 'smart-money'];
  const activeTool = supported.includes(tool) ? tool : 'market-movers';

  try {
    const response = await yahooFinance.quote(universe);
    const quotes = (Array.isArray(response) ? response : [response]) as ToolQuote[];
    
    const results = quotes
      .filter(quote => quote.symbol && quote.regularMarketPrice != null)
      .map(quote => {
        const symbol = quote.symbol!;
        const price = quote.regularMarketPrice!;
        const change = quote.regularMarketChangePercent ?? 0;
        const volume = quote.regularMarketVolume ?? 0;
        const avgVol = quote.averageDailyVolume10Day ?? volume;
        const volumeRatio = avgVol > 0 ? (volume / avgVol) : 1.0;
        const nearHigh = quote.fiftyTwoWeekHigh ? price >= quote.fiftyTwoWeekHigh * 0.97 : false;

        let tag = signalDatabase[symbol] || (change >= 0 ? 'Bullish Momentum' : 'Pullback Re-entry');
        if (nearHigh) tag = '52W High Breakout';
        else if (volumeRatio >= 1.4) tag = `${volumeRatio.toFixed(1)}x Volume Surge`;

        return {
          symbol,
          name: quote.shortName || symbol,
          price,
          change,
          volume,
          volumeRatio: parseFloat(volumeRatio.toFixed(2)),
          marketCap: quote.marketCap,
          rating: quote.averageAnalystRating || 'Buy',
          tag,
          isNearHigh: nearHigh,
        };
      });

    if (activeTool === 'market-movers') {
      results.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
    } else if (activeTool === 'stock-picker') {
      results.sort((a, b) => (b.change * 0.6 + (b.volumeRatio * 10)) - (a.change * 0.6 + (a.volumeRatio * 10)));
    } else if (activeTool === 'smart-signals') {
      results.sort((a, b) => (b.isNearHigh ? 100 : 0 + b.volumeRatio) - (a.isNearHigh ? 100 : 0 + a.volumeRatio));
    } else if (activeTool === 'smart-money') {
      results.sort((a, b) => (b.marketCap || 0) - (a.marketCap || 0));
    }

    return NextResponse.json({
      tool: activeTool,
      results: results.slice(0, 15),
      live: true,
      fetchedAt: Date.now()
    });
  } catch (error) {
    console.error(`Tool data fetch failed for ${tool}`, error);
    return NextResponse.json({ error: 'Live tool data is unavailable.', results: [], live: false }, { status: 502 });
  }
}