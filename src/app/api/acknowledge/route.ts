import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

interface AcknowledgeItem {
  symbol: string;
  price: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { symbol, price, items } = body as { symbol?: string; price?: number; items?: AcknowledgeItem[] };
    const user = getSessionUser(req);

    if (!user) {
      // For guest users, return success so frontend state updates cleanly
      return NextResponse.json({ success: true, isGuest: true });
    }

    if (Array.isArray(items) && items.length > 0) {
      const stmt = db.prepare(`
        UPDATE watchlist_items 
        SET last_seen_price = ?, last_seen_at = CURRENT_TIMESTAMP 
        WHERE user_id = ? AND symbol = ?
      `);

      const transaction = db.transaction((updateItems: AcknowledgeItem[]) => {
        for (const item of updateItems) {
          if (item.symbol && item.price !== undefined) {
            stmt.run(item.price, user.id, item.symbol.toUpperCase());
          }
        }
      });

      transaction(items);
      return NextResponse.json({ success: true, count: items.length });
    }

    if (!symbol || price === undefined) {
      return NextResponse.json({ error: 'Missing symbol or price parameters' }, { status: 400 });
    }

    const stmt = db.prepare(`
      UPDATE watchlist_items 
      SET last_seen_price = ?, last_seen_at = CURRENT_TIMESTAMP 
      WHERE user_id = ? AND symbol = ?
    `);

    stmt.run(price, user.id, symbol.toUpperCase());

    return NextResponse.json({ success: true, symbol: symbol.toUpperCase() });
  } catch (error) {
    console.error('Error in acknowledge API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

