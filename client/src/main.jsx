import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const api = async (url, opt = {}) => {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', ...opt });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || r.statusText);
  return j;
};

function App() {
  const [h, setH] = useState(null); const [err, setErr] = useState('');
  const [notes, setNotes] = useState([]); const [text, setText] = useState('');
  const [login, setLogin] = useState({ user: '', password: '' });
  const load = async () => { const x = await api('/api/health'); setH(x); if (x.user) setNotes(await api('/api/notes')); };
  useEffect(() => { load().catch(e => setErr(e.message)); }, []);
  const run = fn => async e => { e && e.preventDefault(); setErr(''); try { await fn(); } catch (x) { setErr(x.message); } };
  if (!h) return <main><p>Loading…</p>{err && <p className="err">{err}</p>}</main>;
  return (
    <main>
      <h1>{h.site}</h1>
      <p className="muted">MongoDB {h.db ? 'connected ✔' : 'not connected yet'} · Express · React · Node</p>
      {err && <p className="err">{err}</p>}
      {!h.user ? (
        <form onSubmit={run(async () => { await api('/api/login', { method: 'POST', body: JSON.stringify(login) }); await load(); })}>
          <h2>Sign in</h2>
          <input placeholder="Username" value={login.user} onChange={e => setLogin({ ...login, user: e.target.value })} />
          <input placeholder="Password" type="password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} />
          <button>Sign in</button>
        </form>
      ) : (
        <>
          <p>Signed in as <b>{h.user}</b> · <a href="#" onClick={run(async () => { await api('/api/logout', { method: 'POST' }); await load(); setNotes([]); })}>Sign out</a></p>
          <form onSubmit={run(async () => { const n = await api('/api/notes', { method: 'POST', body: JSON.stringify({ text }) }); setNotes([n, ...notes]); setText(''); })}>
            <h2>Notes (saved in MongoDB)</h2>
            <input placeholder="Write a note" value={text} onChange={e => setText(e.target.value)} />
            <button>Add</button>
          </form>
          <ul>{notes.map(n => <li key={n._id}>{n.text} <button className="link" onClick={run(async () => { await api('/api/notes/' + n._id, { method: 'DELETE' }); setNotes(notes.filter(x => x._id !== n._id)); })}>✕</button></li>)}</ul>
        </>
      )}
      <footer>Start building in <code>client/src</code> and <code>server/</code>. Push to the repo and Coolify redeploys.</footer>
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
