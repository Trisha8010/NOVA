import { NextResponse } from 'next/server';

const events = [
  { date: '2026-09-08', type: 'Earnings', symbol: 'ORCL', title: 'Oracle quarterly results', detail: 'After market close' },
  { date: '2026-09-09', type: 'Economic', symbol: 'CPI', title: 'Consumer price index', detail: '08:30 ET' },
  { date: '2026-09-10', type: 'Earnings', symbol: 'ADBE', title: 'Adobe quarterly results', detail: 'After market close' },
  { date: '2026-09-11', type: 'Dividend', symbol: 'MSFT', title: 'Microsoft ex-dividend date', detail: 'Market open' },
  { date: '2026-09-15', type: 'Economic', symbol: 'FOMC', title: 'Federal Reserve decision', detail: '14:00 ET' },
];

export async function GET() {
  return NextResponse.json({ events });
}
