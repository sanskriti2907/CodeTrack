import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as derive,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { check, string, zone } from './input.js';
const scrypt = promisify(derive);
const hash = (value) => createHash('sha256').update(value).digest('hex');
const lifetime = 7 * 24 * 3600000;
const passwordKey = (value, salt) =>
  scrypt(value, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
export const safeUser = (u) => ({ name: u.name, email: u.email, zone: u.zone, goal: u.goal });
export function auth(app, store, clock) {
  const limits = new Map();
  const cookie = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  };
  app.use('/api', async (req, res, next) => {
    const value = (req.headers.cookie ?? '').match(
      /(?:^|;\s*)ct_session=([0-9a-f]{64})(?:;|$)/,
    )?.[1];
    if (value) {
      req.sid = hash(value);
      const session = await store.get('sessions', req.sid);
      if (session && new Date(session.expires).getTime() > clock()) {
        const user = await store.get('users', session.account);
        if (user && !user.deleting && session.owner === user.owner) req.user = user;
      } else if (session) await store.remove('sessions', req.sid);
    }
    next();
  });
  for (const route of ['register', 'login'])
    app.post('/api/' + route, async (req, res) => {
      const now = clock();
      for (const [key, value] of limits) if (value.until <= now) limits.delete(key);
      const limit = limits.get(req.ip) ?? { count: 0, until: now + 600000 };
      limits.set(req.ip, limit);
      check(++limit.count <= 30, 'Too many sign-in attempts. Try again in ten minutes.', 429);
      const email = string(req.body.email, 'email', 254).toLowerCase();
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email.');
      const pw = req.body.password;
      check(
        typeof pw === 'string' && pw.length >= 10 && pw.length <= 128,
        'Use a password of 10–128 characters.',
      );
      const account = hash(email);
      let user = await store.get('users', account);
      if (route === 'register') {
        const name = string(req.body.name, 'display name', 64);
        const timeZone = zone(req.body.zone ?? 'UTC');
        const salt = randomBytes(16).toString('hex');
        const key = (await passwordKey(pw, salt)).toString('hex');
        user = {
          _id: account,
          owner: randomUUID(),
          name,
          email,
          salt,
          key,
          zone: timeZone,
          goal: { unit: 'attempts', target: 2 },
          version: 1,
        };
        check(await store.insert('users', user), 'Unable to register this email.', 409);
      } else {
        const actual = await passwordKey(pw, user?.salt ?? 'unregistered-account');
        check(
          user && !user.deleting && timingSafeEqual(actual, Buffer.from(user.key, 'hex')),
          'Incorrect email or password.',
          401,
        );
      }
      const token = randomBytes(32).toString('hex');
      await store.insert('sessions', {
        _id: hash(token),
        account,
        owner: user.owner,
        expires: new Date(now + lifetime),
      });
      if (req.sid) await store.remove('sessions', req.sid);
      res
        .cookie('ct_session', token, { ...cookie, maxAge: lifetime })
        .status(route === 'register' ? 201 : 200)
        .json(safeUser(user));
    });
  app.use('/api', (req, res, next) => {
    check(req.user, 'Please sign in.', 401);
    next();
  });
  app.get('/api/me', (req, res) => res.json(safeUser(req.user)));
  app.post('/api/logout', async (req, res) => {
    await store.remove('sessions', req.sid);
    res.clearCookie('ct_session', cookie).json({ ok: true });
  });
}
