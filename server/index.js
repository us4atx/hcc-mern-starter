// HCC MERN starter: Express API + the built React app, MongoDB through MONGODB_URI.
// Env (set by the DevSite Manager in Coolify): MONGODB_URI, ADMIN_USER, ADMIN_PASSWORD, SESSION_SECRET, SITE_NAME, PORT
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient, ObjectId } from 'mongodb';

const dir = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const app = express();
app.use(express.json({ limit: '1mb' }));
app.disable('x-powered-by');
// Dev site: keep search engines out
app.use((req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next(); });

let db = null;
if (process.env.MONGODB_URI) {
  const client = new MongoClient(process.env.MONGODB_URI);
  client.connect().then(() => { db = client.db(); console.log('MongoDB connected'); })
    .catch(e => console.error('MongoDB connection failed:', e.message));
}

// signed cookie session (no extra packages)
const sign = v => v + '.' + crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
const unsign = s => { const i = (s || '').lastIndexOf('.'); if (i < 0) return null; const v = s.slice(0, i); return sign(v) === s ? v : null; };
const cookie = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(x => x[0]));
const who = req => { const v = unsign(decodeURIComponent(cookie(req).sid || '')); if (!v) return null; const [u, exp] = v.split('|'); return Date.now() < +exp ? u : null; };
const needLogin = (req, res, next) => who(req) ? next() : res.status(401).json({ error: 'Please sign in' });
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

app.get('/api/health', (req, res) => res.json({ ok: true, site: process.env.SITE_NAME || 'MERN starter', db: !!db, user: who(req) }));
app.post('/api/login', (req, res) => {
  const { user, password } = req.body || {};
  if (!ADMIN_PASSWORD || !same(user, ADMIN_USER) || !same(password, ADMIN_PASSWORD)) return res.status(401).json({ error: 'Wrong username or password' });
  const v = sign(`${ADMIN_USER}|${Date.now() + 7 * 864e5}`);
  res.set('Set-Cookie', `sid=${encodeURIComponent(v)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`).json({ ok: true, user: ADMIN_USER });
});
app.post('/api/logout', (req, res) => res.set('Set-Cookie', 'sid=; Path=/; Max-Age=0').json({ ok: true }));

// Example collection: notes
const notes = () => { if (!db) throw new Error('Database not connected yet'); return db.collection('notes'); };
app.get('/api/notes', needLogin, async (req, res, next) => { try { res.json(await notes().find().sort({ created: -1 }).limit(200).toArray()); } catch (e) { next(e); } });
app.post('/api/notes', needLogin, async (req, res, next) => {
  try { const text = String((req.body || {}).text || '').slice(0, 2000).trim(); if (!text) return res.status(400).json({ error: 'Text is empty' });
    const doc = { text, created: new Date() }; const r = await notes().insertOne(doc); res.json({ _id: r.insertedId, ...doc }); } catch (e) { next(e); }
});
app.delete('/api/notes/:id', needLogin, async (req, res, next) => { try { await notes().deleteOne({ _id: new ObjectId(req.params.id) }); res.json({ ok: true }); } catch (e) { next(e); } });

// React app (client/dist)
const web = path.join(dir, '..', 'client', 'dist');
app.use(express.static(web));
app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(web, 'index.html')));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: err.message }); });
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
