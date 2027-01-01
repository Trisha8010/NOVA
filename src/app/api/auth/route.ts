import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getCookie, getSessionUser, SESSION_COOKIE } from '@/lib/auth';

const SESSION_DAYS = 30;

type UserRecord = {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  email_verified: number;
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const hashPassword = (password: string) => {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password: string, storedHash: string) => {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const derivedHash = scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(hash, 'hex');
  return storedBuffer.length === derivedHash.length && timingSafeEqual(storedBuffer, derivedHash);
};

const createToken = () => randomBytes(32).toString('hex');

export async function GET(req: Request) {
  const user = getSessionUser(req);
  return NextResponse.json({ user: user || null });
}

export async function POST(req: Request) {
  const body = await req.json() as { action?: string; name?: string; email?: string; password?: string };
  const action = body.action;

  if (action === 'signup') {
    const name = body.name?.trim();
    const email = body.email ? normalizeEmail(body.email) : '';
    const password = body.password || '';
    if (!name || !email || password.length < 8) {
      return NextResponse.json({ error: 'Enter your name, a valid email, and a password with at least 8 characters.' }, { status: 400 });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });

    const userId = randomUUID();
    db.prepare('INSERT INTO users (id, username, email, password_hash, email_verified) VALUES (?, ?, ?, ?, 1)').run(userId, name, email, hashPassword(password));

    return NextResponse.json({ message: 'Account created. You can now log in.' }, { status: 201 });
  }

  if (action === 'login') {
    const email = body.email ? normalizeEmail(body.email) : '';
    const password = body.password || '';
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRecord | undefined;
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    }
    const sessionToken = createToken();
    db.prepare('INSERT INTO auth_sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(sessionToken, user.id, Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    const response = NextResponse.json({ user: { id: user.id, username: user.username, email: user.email } });
    response.cookies.set(SESSION_COOKIE, sessionToken, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: SESSION_DAYS * 24 * 60 * 60, path: '/' });
    return response;
  }

  if (action === 'logout') {
    const sessionToken = getCookie(req, SESSION_COOKIE);
    if (sessionToken) db.prepare('DELETE FROM auth_sessions WHERE token = ?').run(sessionToken);
    const response = NextResponse.json({ success: true });
    response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, expires: new Date(0), path: '/' });
    return response;
  }

  return NextResponse.json({ error: 'Unknown authentication action.' }, { status: 400 });
}
