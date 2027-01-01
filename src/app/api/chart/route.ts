import { NextResponse } from 'next/server';
import yahooFinance from '@/lib/yahoo';

type ChartPoint = { timestamp: number; close: number };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol')?.trim().toUpperCase();
  const period = searchParams.get('period') === 'weekly' ? 'weekly' : 'daily';

  if (!symbol) {
    return NextResponse.json({ error: 'Missing symbol parameter' }, { status: 400 });
  }

  try {
    const period2 = new Date();
    const period1 = new Date(period2.getTime() - (period === 'weekly' ? 84 : 30) * 24 * 60 * 60 * 1000);
    const result = await yahooFinance.chart(symbol, {
      period1,
      period2,
      interval: period === 'weekly' ? '1wk' : '1d',
    });
    const points: ChartPoint[] = result.quotes
      .filter(point => point.close != null && point.date != null)
      .map(point => ({ timestamp: new Date(point.date).getTime(), close: point.close as number }));

    return NextResponse.json({ symbol, period, points, live: true, fetchedAt: Date.now() });
  } catch (error) {
    console.error(`Yahoo chart fetch failed for ${symbol}`, error);
    return NextResponse.json({ symbol, points: [], live: false, error: 'Live chart unavailable' }, { status: 502 });
  }
}