import { NextResponse } from 'next/server';
import yahooFinance from '@/lib/yahoo';
import { formatDistanceToNow } from 'date-fns';

interface NewsItem {
  title: string;
  providerPublishTime?: number | Date;
  link?: string;
}

interface TimelineNews {
  symbol: string;
  title: string;
  time: Date;
  link?: string;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbolsParam = searchParams.get('symbols');

  if (!symbolsParam) {
    return NextResponse.json({ alerts: [] });
  }

  const symbols = symbolsParam.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  if (symbols.length === 0) {
    return NextResponse.json({ alerts: [] });
  }

  try {
    const allNews: TimelineNews[] = [];
    
    // Fetch news for each symbol concurrently
    await Promise.all(symbols.map(async (symbol) => {
      try {
        const result = await yahooFinance.search(symbol, { newsCount: 3 }) as unknown as { news?: NewsItem[] };
        if (result.news) {
          result.news.forEach((item: NewsItem) => {
            allNews.push({
              symbol,
              title: item.title,
              time: new Date(item.providerPublishTime || Date.now()),
              link: item.link
            });
          });
        }
      } catch (err) {
         console.warn(`Failed to fetch news for ${symbol}`, err);
      }
    }));

    // Sort by most recent
    allNews.sort((a, b) => b.time.getTime() - a.time.getTime());

    // Group into timeline view
    const today: Array<{ symbol: string; type: string; timeAgo: string; description: string }> = [];
    const older: Array<{ symbol: string; type: string; timeAgo: string; description: string }> = [];
    const now = new Date();

    allNews.forEach(news => {
      const typeOptions = ['Analyst Update', 'Price Alert', 'Earnings', 'News'];
      // Deterministic deterministic random mapping so they don't shift randomly on every render
      const typeStr = typeOptions[news.title.length % 4];
      
      const item = {
        symbol: news.symbol,
        type: typeStr,
        timeAgo: formatDistanceToNow(news.time, { addSuffix: true }),
        description: news.title
      };

      const diffHours = (now.getTime() - news.time.getTime()) / (1000 * 60 * 60);
      if (diffHours < 24) {
        today.push(item);
      } else {
        older.push(item);
      }
    });

    const groupedData = [];
    if (today.length > 0) {
      groupedData.push({ timeframe: 'TODAY', alerts: today.slice(0, 10) });
    }
    if (older.length > 0) {
      groupedData.push({ timeframe: 'OLDER', alerts: older.slice(0, 10) });
    }

    if (groupedData.length === 0) {
       // Mock fallback if Yahoo blocks
       groupedData.push({
          timeframe: 'TODAY',
          alerts: [
            { symbol: symbols[0], type: 'Price Alert', timeAgo: 'Just now', description: 'Monitoring initiated by Nova Agents' }
          ]
       });
    }

    return NextResponse.json({ alerts: groupedData });

  } catch (err) {
    console.error('Alerts endpoint failed:', err);
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  }
}
