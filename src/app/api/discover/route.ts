import { NextResponse } from 'next/server';

const ideas = [
  { symbol: 'NVDA', name: 'NVIDIA Corp.', theme: 'AI infrastructure', signal: 'Strong momentum', change: '+1.24%' },
  { symbol: 'AVGO', name: 'Broadcom Inc.', theme: 'AI infrastructure', signal: 'Earnings watch', change: '+1.08%' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', theme: 'Cloud platforms', signal: 'Steady compounder', change: '+0.58%' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', theme: 'Cloud platforms', signal: 'Watchlist favorite', change: '+0.73%' },
  { symbol: 'LLY', name: 'Eli Lilly & Co.', theme: 'Healthcare innovation', signal: 'Analyst interest', change: '+0.92%' },
  { symbol: 'TSLA', name: 'Tesla Inc.', theme: 'Mobility and energy', signal: 'High attention', change: '-0.41%' },
];

export async function GET() {
  return NextResponse.json({ ideas, updatedAt: new Date().toISOString() });
}
