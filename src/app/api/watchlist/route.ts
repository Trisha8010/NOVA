import { NextResponse } from 'next/server';
import db from '@/lib/db';
import yahooFinance from '@/lib/yahoo';
import { getSessionUser } from '@/lib/auth';

const GUEST_DEFAULT_ITEMS = [
  { symbol: 'NVDA', last_seen_price: 118.50, last_seen_at: new Date(Date.now() - 86400000).toISOString() },
  { symbol: 'AAPL', last_seen_price: 224.20, last_seen_at: new Date(Date.now() - 43200000).toISOString() },
  { symbol: 'MSFT', last_seen_price: 412.00, last_seen_at: new Date(Date.now() - 86400000).toISOString() },
  { symbol: 'TSLA', last_seen_price: 215.30, last_seen_at: new Date(Date.now() - 172800000).toISOString() },
  { symbol: 'AMZN', last_seen_price: 174.50, last_seen_at: new Date(Date.now() - 86400000).toISOString() },
  { symbol: 'GOOGL', last_seen_price: 161.10, last_seen_at: new Date(Date.now() - 86400000).toISOString() },
  { symbol: 'META', last_seen_price: 505.40, last_seen_at: new Date(Date.now() - 43200000).toISOString() },
  { symbol: 'PLTR', last_seen_price: 27.80, last_seen_at: new Date(Date.now() - 86400000).toISOString() }
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const watchlistIdParam = searchParams.get('watchlistId');
  const user = getSessionUser(req);

  if (!user) {
    // Unauthenticated user / logged out state — reset watchlist items to empty list
    return NextResponse.json({
      isGuest: true,
      watchlists: [{ id: 'default', name: 'Main Watchlist' }],
      activeWatchlistId: 'default',
      items: []
    });
  }

  try {
    // Ensure default watchlist exists for user
    const getWatchlistsStmt = db.prepare('SELECT * FROM watchlists WHERE user_id = ? ORDER BY created_at ASC');
    let watchlists = getWatchlistsStmt.all(user.id) as Array<{ id: string; name: string }>;

    if (watchlists.length === 0) {
      const createDefaultStmt = db.prepare('INSERT INTO watchlists (id, user_id, name) VALUES (?, ?, ?)');
      createDefaultStmt.run('default', user.id, 'Main Watchlist');
      watchlists = [{ id: 'default', name: 'Main Watchlist' }];

      // Seed default items if user has no items yet
      const countStmt = db.prepare('SELECT COUNT(*) as count FROM watchlist_items WHERE user_id = ?');
      const countRes = countStmt.get(user.id) as { count: number };
      if (countRes.count === 0) {
        const insertItem = db.prepare('INSERT INTO watchlist_items (user_id, watchlist_id, symbol, last_seen_price, last_seen_at) VALUES (?, ?, ?, ?, ?)');
        for (const item of GUEST_DEFAULT_ITEMS) {
          try {
            insertItem.run(user.id, 'default', item.symbol, item.last_seen_price, item.last_seen_at);
          } catch {
            // ignore duplicate
          }
        }
      }
    }

    const activeWatchlistId = watchlistIdParam || watchlists[0].id;
    const stmt = db.prepare('SELECT * FROM watchlist_items WHERE user_id = ? AND watchlist_id = ? ORDER BY added_at DESC');
    const items = stmt.all(user.id, activeWatchlistId);

    return NextResponse.json({
      isGuest: false,
      watchlists,
      activeWatchlistId,
      items
    });
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, name, symbol, watchlistId } = body;
    const user = getSessionUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Please log in to customize watchlists.' }, { status: 401 });
    }

    const targetWatchlistId = watchlistId || 'default';

    if (action === 'create_watchlist') {
      if (!name || typeof name !== 'string' || !name.trim()) {
        return NextResponse.json({ error: 'Watchlist name is required' }, { status: 400 });
      }
      const newId = `wl_${Date.now()}`;
      const stmt = db.prepare('INSERT INTO watchlists (id, user_id, name) VALUES (?, ?, ?)');
      stmt.run(newId, user.id, name.trim());
      return NextResponse.json({ success: true, watchlist: { id: newId, name: name.trim() } }, { status: 201 });
    }

    if (!symbol) {
      return NextResponse.json({ error: 'Missing symbol' }, { status: 400 });
    }

    const upperSymbol = symbol.toUpperCase();
    let initialPrice: number | null = null;

    try {
      const q = await yahooFinance.quote(upperSymbol) as { regularMarketPrice?: number };
      if (q && q.regularMarketPrice) {
        initialPrice = q.regularMarketPrice;
      }
    } catch {
      console.warn(`Quote lookup during add failed for ${upperSymbol}, proceeding.`);
    }

    const existingStmt = db.prepare('SELECT id FROM watchlist_items WHERE user_id = ? AND watchlist_id = ? AND symbol = ?');
    const existing = existingStmt.get(user.id, targetWatchlistId, upperSymbol);
    if (existing) {
      return NextResponse.json({ error: 'Symbol already in this watchlist' }, { status: 409 });
    }

    const stmt = db.prepare(`
      INSERT INTO watchlist_items (user_id, watchlist_id, symbol, last_seen_price, last_seen_at) 
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(user.id, targetWatchlistId, upperSymbol, initialPrice);

    return NextResponse.json({ success: true, symbol: upperSymbol, watchlistId: targetWatchlistId }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error adding to watchlist:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const user = getSessionUser(req);
    const symbol = searchParams.get('symbol');
    const watchlistId = searchParams.get('watchlistId') || 'default';
    const deleteWatchlist = searchParams.get('deleteWatchlist');

    if (!user) {
      return NextResponse.json({ error: 'Please log in to manage watchlists.' }, { status: 401 });
    }

    if (deleteWatchlist) {
      db.prepare('DELETE FROM watchlist_items WHERE user_id = ? AND watchlist_id = ?').run(user.id, deleteWatchlist);
      db.prepare('DELETE FROM watchlists WHERE user_id = ? AND id = ?').run(user.id, deleteWatchlist);
      return NextResponse.json({ success: true, deletedWatchlistId: deleteWatchlist });
    }

    if (!symbol) {
      return NextResponse.json({ error: 'Missing symbol' }, { status: 400 });
    }

    const stmt = db.prepare('DELETE FROM watchlist_items WHERE user_id = ? AND watchlist_id = ? AND symbol = ?');
    stmt.run(user.id, watchlistId, symbol.toUpperCase());

    return NextResponse.json({ success: true, symbol: symbol.toUpperCase(), watchlistId });
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

