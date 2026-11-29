import { useEffect, useState } from 'react';
import { store } from './sync';
import { createRoom, normaliseCode } from './room';
import { HostScreen } from './ui/HostScreen';
import { PlayerScreen } from './ui/PlayerScreen';
import { Btn } from './ui/common';
import { finishSignIn } from './music/spotify';

export function navigate(path: string) {
  history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  return path;
}

export function App() {
  const path = usePath();
  const [, kind, code] = path.split('/');
  if (kind === 'spotify-callback') return <SpotifyCallback />;
  if (kind === 'tv' && code) return <HostScreen code={normaliseCode(code)} />;
  if (kind === 'join' && code) return <PlayerScreen code={normaliseCode(code)} />;
  return <Home />;
}

function Home() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const host = async () => {
    setBusy(true);
    try { navigate(`/tv/${await createRoom()}`); } catch (e) { setErr('Couldn’t create a room. Check the Firebase settings.'); setBusy(false); }
  };
  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = normaliseCode(code);
    if (!c) return;
    if (!(await store.exists(c))) { setErr(`No game called ${c}. Check the code on the TV.`); return; }
    navigate(`/join/${c}`);
  };
  return (
    <div className="home">
      <div className="snow" aria-hidden="true" />
      <h1 className="display">Edwards Christmas Games</h1>
      <p className="muted">One screen hosts. Everyone else plays on their phone.</p>
      <div className="home-cards">
        <form className="panel stack" onSubmit={join}>
          <h2 className="display">Join a game</h2>
          <label className="field">
            <span>Room code from the TV</span>
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoCapitalize="characters" autoComplete="off" placeholder="SNOW" maxLength={8} />
          </label>
          <Btn type="submit" disabled={!code.trim()}>Join</Btn>
        </form>
        <div className="panel stack">
          <h2 className="display">Host on this screen</h2>
          <p className="muted">Use this on the TV or laptop everyone can see.</p>
          <Btn kind="ghost" onClick={host} disabled={busy}>{busy ? 'Setting up…' : 'Start a games night'}</Btn>
        </div>
      </div>
      {err && <p className="warn">{err}</p>}
      {store.mode === 'local' && <p className="muted small">Local test mode: rooms only work between tabs in this browser.</p>}
    </div>
  );
}

function SpotifyCallback() {
  useEffect(() => { finishSignIn().then((back) => navigate(back)); }, []);
  return <div className="home"><p className="display big">Connecting Spotify…</p></div>;
}
