import db from '@/lib/db';

export const SESSION_COOKIE = 'nova_session';

type SessionRecord = {
  user_id: string;
  expires_at: number;
};

export type SessionUser = {
  id: string;
  username: string;
  email: string;
  email_verified: number;
};

export const getCookie = (req: Request, name: string) => {
  const cookieHeader = req.headers.get('cookie') || '';
  const cookie = cookieHeader.split(';').map(value => value.trim()).find(value => value.startsWith(`${name}=`));
  return cookie?.slice(name.length + 1);
};

export const getSessionUser = (req: Request) => {
  const sessionToken = getCookie(req, SESSION_COOKIE);
  if (!sessionToken) return undefined;

  const session = db.prepare('SELECT user_id, expires_at FROM auth_sessions WHERE token = ? AND expires_at > ?').get(sessionToken, Date.now()) as SessionRecord | undefined;
  if (!session) return undefined;

  return db.prepare('SELECT id, username, email, email_verified FROM users WHERE id = ?').get(session.user_id) as SessionUser | undefined;
};
