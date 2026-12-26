import { useEffect, useState } from 'react';
import { DEMO_PLAYLIST, DEMO_TRACKS, demoPlayer } from '../music/demo';
import * as sp from '../music/spotify';
import type { MusicPlayer, PlaylistInfo, Track } from '../music/types';
import { secondsLeft } from '../lib/hooks';
import { displayTitle, matches, shuffle, titleVariants } from '../lib/match';
import { Avatar, Btn, Countdown, Phone, ScoreChips, Waiting } from '../ui/common';
import { FinalScreen, HostBar, addScores, useOnce, withDefaults } from './shared';
import type { GameModule, GameProps } from './types';

const STEPS = [1, 2, 5, 10];
const PTS = [1000, 750, 500, 250];
const PARTIAL = 200;
const GUESS_SECS = 12;

interface Song extends Track { startMs: number }
interface Progress { artist?: boolean; title?: boolean; locked?: number }
interface State {
  stage: 'setup' | 'clip' | 'guess' | 'reveal' | 'final';
  songs: Song[];
  i: number;
  step: number;
  playing: boolean;
  deadline: number;
  progress: Record<string, Progress>;
  scores: Record<string, number>;
  delta: Record<string, number>;
  source: string;
}
const D: Partial<State> = { songs: [], progress: {}, scores: {}, delta: {}, i: 0, step: 0, playing: false };

// The TV keeps its music player here (not in the shared room state).
let music: MusicPlayer | null = null;
const playerFor = (s: State) => music ?? (s.songs[0]?.uri.startsWith('demo:') ? demoPlayer : null);

function create(): Partial<State> {
  return { stage: 'setup', i: 0, step: 0, scores: {}, progress: {}, delta: {} };
}

function grade(song: Song, artist: string, title: string) {
  return {
    artist: Boolean(artist) && matches(artist, song.artists),
    title: Boolean(title) && matches(title, titleVariants(song.title)),
  };
}

// ---------------- TV ----------------
function Host(props: GameProps) {
  const { room, players, api, now } = props;
  const s = withDefaults<State>(room.game, D);
  const inputs = room.inputs ?? {};
  const song = s.songs[s.i];
  const [err, setErr] = useState('');
  const secs = secondsLeft(s.deadline, now);
  const open = players.filter((p) => s.progress[p.id]?.locked === undefined);

  const runClip = async () => {
    const m = playerFor(s);
    if (!m) { setErr('The TV lost its Spotify connection. Use "Reconnect Spotify" below.'); return; }
    try {
      await m.playClip(song, song.startMs, STEPS[s.step] * 1000, () => api.setGame({ playing: true }));
      await api.setGame({ playing: false, stage: 'guess', deadline: Date.now() + GUESS_SECS * 1000 });
    } catch (e) { setErr(String(e)); api.setGame({ playing: false, stage: 'guess', deadline: Date.now() + GUESS_SECS * 1000 }); }
  };
  useOnce(`clip-${s.i}-${s.step}`, s.stage === 'clip' && !!song, runClip);

  const endStep = () => {
    const progress = { ...s.progress };
    for (const p of players) {
      const cur = { ...(progress[p.id] ?? {}) };
      if (cur.locked !== undefined) continue;
      const inp = inputs[p.id];
      if (inp && inp.i === s.i && inp.step === s.step) {
        const g = grade(song, inp.artist ?? '', inp.title ?? '');
        cur.artist = cur.artist || g.artist;
        cur.title = cur.title || g.title;
        if (cur.artist && cur.title) cur.locked = s.step;
      }
      progress[p.id] = cur;
    }
    const everyone = players.every((p) => progress[p.id]?.locked !== undefined);
    if (everyone || s.step >= STEPS.length - 1) {
      const delta: Record<string, number> = {};
      for (const p of players) {
        const pr = progress[p.id] ?? {};
        if (pr.locked !== undefined) delta[p.id] = PTS[pr.locked];
        else if (pr.artist || pr.title) delta[p.id] = PARTIAL;
      }
      api.setGame({ progress, stage: 'reveal', delta, scores: addScores(s.scores, delta) }, true);
      playerFor(s)?.play(song, song.startMs).catch(() => {});
    } else {
      api.setGame({ progress, stage: 'clip', step: s.step + 1 }, true);
    }
  };
  const allSent = open.length > 0 && open.every((p) => inputs[p.id]?.i === s.i && inputs[p.id]?.step === s.step);
  useOnce(`grade-${s.i}-${s.step}`, s.stage === 'guess' && (secs === 0 || allSent), endStep);

  const next = async () => {
    await playerFor(s)?.pause().catch(() => {});
    if (s.i + 1 >= s.songs.length) api.setGame({ stage: 'final' });
    else api.setGame({ i: s.i + 1, step: 0, stage: 'clip', progress: null, delta: null }, true);
  };

  if (s.stage === 'setup') return <Setup {...props} onError={setErr} err={err} />;
  if (s.stage === 'final') return <FinalScreen title="Quick Fire champions" scores={s.scores} players={players} api={api} room={room} now={now} />;

  const byStep = (k: number) => players.filter((p) => s.progress[p.id]?.locked === k);
  return (
    <div className="stack">
      <div className="row between">
        <span className="tag">Song {s.i + 1} of {s.songs.length} · {s.source}</span>
        {s.stage === 'guess' && <Countdown secs={secs} total={GUESS_SECS} />}
      </div>

      {s.stage !== 'reveal' ? (
        <div className="qf-main">
          <div className={`qf-ring ${s.playing ? 'qf-playing' : ''}`}>
            <span className="display qf-secs">{STEPS[s.step]}s</span>
            <span className="muted">{s.stage === 'clip' ? (s.playing ? 'Listen…' : 'Get ready…') : 'Type your guess'}</span>
          </div>
          <div className="stack grow">
            <div className="qf-steps">
              {STEPS.map((sec, k) => (
                <div key={k} className={`qf-step ${k === s.step ? 'on' : k < s.step ? 'done' : ''}`}>
                  <span className="display">{sec}s</span>
                  <span className="small">{PTS[k]} pts</span>
                  <span className="row gap-s">{byStep(k).map((p) => <Avatar key={p.id} p={p} size={24} />)}</span>
                </div>
              ))}
            </div>
            <div className="answer-strip">
              <span className="muted">{players.length - open.length} got it · {open.filter((p) => inputs[p.id]?.step === s.step).length} of {open.length} guessed this clip</span>
              <div className="row gap-s wrap">
                {players.map((p) => {
                  const pr = s.progress[p.id] ?? {};
                  const status = pr.locked !== undefined ? 'Got it' : inputs[p.id]?.step === s.step ? 'Guessed' : pr.artist ? 'Has artist' : pr.title ? 'Has title' : '';
                  return <span key={p.id} className={`chip ${pr.locked !== undefined ? 'chip-on' : ''}`}><Avatar p={p} size={28} /> {p.name}{status && <span className="small muted">· {status}</span>}</span>;
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="qf-reveal">
          {song.art ? <img src={song.art} alt="" className="qf-art" /> : <div className="qf-art qf-art-blank" aria-hidden="true"><span>♫</span></div>}
          <div className="stack">
            <h2 className="display question">{displayTitle(song.title)}</h2>
            <p className="display big muted">{song.artists.join(', ')}</p>
            <div className="row gap-s wrap">
              {players.filter((p) => s.delta[p.id]).map((p) => {
                const pr = s.progress[p.id] ?? {};
                return <span key={p.id} className="chip chip-on"><Avatar p={p} size={28} /> {p.name} · {pr.locked !== undefined ? `${STEPS[pr.locked]}s` : pr.artist ? 'artist only' : 'title only'} · +{s.delta[p.id]}</span>;
              })}
              {!players.some((p) => s.delta[p.id]) && <span className="muted">Nobody got this one!</span>}
            </div>
            <ScoreChips players={players} scores={s.scores} delta={s.delta} />
          </div>
        </div>
      )}
      {err && <p className="warn">{err}</p>}
      <HostBar onQuit={() => { playerFor(s)?.pause().catch(() => {}); api.quit(); }}>
        {s.stage === 'guess' && <Btn kind="ghost" onClick={() => playerFor(s)?.playClip(song, song.startMs, STEPS[s.step] * 1000).catch(() => {})}>Replay clip</Btn>}
        {s.stage === 'guess' && <Btn kind="ghost" onClick={endStep}>Next clip now</Btn>}
        {s.stage === 'reveal' && <Btn onClick={next}>{s.i + 1 >= s.songs.length ? 'Final scores' : 'Next song'}</Btn>}
        {!playerFor(s) && sp.signedIn() && <Btn kind="ghost" onClick={async () => { try { const sv = sp.savedDevice(); if (sv) { const devs = await sp.otherDevices(); const hit = devs.find((x) => x.name === sv.name) ?? sp.pickTv(devs); if (!hit) throw new Error(`Spotify can't see ${sv.name}. Open Spotify on the TV and try again.`); music = sp.spotifyPlayer(hit.id, hit.name); } else music = sp.spotifyPlayer(await sp.connectTvSpeaker()); setErr(''); } catch (e) { setErr(String(e)); } }}>Reconnect Spotify</Btn>}
      </HostBar>
    </div>
  );
}

function Setup({ api, onError, err }: GameProps & { onError: (e: string) => void; err: string }) {
  const configured = sp.spotifyConfigured();
  const signed = configured && sp.signedIn();
  const [lists, setLists] = useState<PlaylistInfo[] | null>(signed ? null : []);
  const [picked, setPicked] = useState<string[]>(signed ? [] : ['demo']);
  const [device, setDevice] = useState(sp.isIOS() ? '' : 'tv');
  const [devices, setDevices] = useState<{ id: string; name: string; type: string }[]>([]);
  const [mode, setMode] = useState<'start' | 'random'>('start');
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!signed) return;
    sp.myPlaylists().then(setLists).catch((e) => { onError(String(e)); setLists([]); });
    refreshDevices();
  }, [signed]);

  const refreshDevices = () => sp.otherDevices().then((d) => {
    setDevices(d);
    setDevice((cur) => (cur && cur !== 'tv' && d.some((x) => x.id === cur)) || (cur === 'tv' && !sp.isIOS()) ? cur : (sp.pickTv(d)?.id ?? cur));
  }).catch(() => {});
  const all = [...(lists ?? []), DEMO_PLAYLIST];
  const toggle = (id: string) => setPicked((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  const start = async () => {
    setBusy(true); onError('');
    try {
      let tracks: Track[] = [];
      const real = picked.filter((id) => id !== 'demo');
      if (real.length) {
        if (!device) throw new Error('Pick a speaker first. On an iPad, open the Spotify app on the LG TV, then press Refresh.');
        if (device === 'tv') music = sp.spotifyPlayer(await sp.connectTvSpeaker());
        else { const dv = devices.find((x) => x.id === device); if (dv) sp.saveDevice({ id: dv.id, name: dv.name }); music = sp.spotifyPlayer(device, dv?.name); }
        for (const id of real) tracks.push(...(await sp.playlistTracks(id)));
      } else {
        music = demoPlayer;
      }
      if (picked.includes('demo')) tracks.push(...DEMO_TRACKS);
      const seen = new Set<string>();
      tracks = shuffle(tracks).filter((t) => !seen.has(t.uri) && seen.add(t.uri)).slice(0, count);
      if (!tracks.length) throw new Error('Those playlists have no playable songs.');
      const songs: Song[] = tracks.map((t) => {
        const canRandom = mode === 'random' && t.durationMs > 100000;
        return { ...t, startMs: canRandom ? 30000 + Math.floor(Math.random() * (t.durationMs - 75000)) : 0 };
      });
      const source = picked.map((id) => all.find((l) => l.id === id)?.name).filter(Boolean).join(' + ');
      await api.setGame({ stage: 'clip', songs, i: 0, step: 0, progress: null, delta: null, source }, true);
    } catch (e) {
      onError(String(e).replace(/^Error: /, ''));
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <h2 className="display question">Pick the music</h2>
      {!configured && <p className="muted">Spotify isn’t set up on this hub yet (add VITE_SPOTIFY_CLIENT_ID). You can still try the game with the silent demo playlist.</p>}
      {configured && !signed && (
        <div className="panel">
          <p>Sign in with the Spotify Premium account that owns your party playlists. The TV becomes the speaker.</p>
          <Btn onClick={() => sp.signIn()}>Sign in to Spotify</Btn>
        </div>
      )}
      <div className="split">
        <div className="panel">
          <h3 className="display">Playlists</h3>
          {lists === null && <p className="muted">Loading your playlists…</p>}
          {signed && lists?.length === 0 && <p className="muted">No playlists found that this account owns or collaborates on. Spotify only lets the game read those.</p>}
          <div className="qf-lists">
            {all.map((l) => (
              <label key={l.id} className={`qf-list ${picked.includes(l.id) ? 'on' : ''}`}>
                <input type="checkbox" checked={picked.includes(l.id)} onChange={() => toggle(l.id)} />
                <span className="grow">{l.name}</span>
                <span className="muted small">{l.count} songs</span>
              </label>
            ))}
          </div>
        </div>
        <div className="panel">
          <h3 className="display">Settings</h3>
          <div className="seg" role="group" aria-label="Clip starts from">
            <button className={mode === 'start' ? 'on' : ''} onClick={() => setMode('start')}>From the start</button>
            <button className={mode === 'random' ? 'on' : ''} onClick={() => setMode('random')}>Random point</button>
          </div>
          <div className="seg" role="group" aria-label="Number of songs">
            {[5, 10, 15, 20].map((n) => <button key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>{n} songs</button>)}
          </div>
          {signed && (
            <label className="field">
              <span>Play the music on</span>
              <select value={device} onChange={(e) => setDevice(e.target.value)}>
                {!sp.isIOS() && <option value="tv">This browser (works on Chrome)</option>}
                {sp.isIOS() && !devices.length && <option value="">No speakers found yet</option>}
                {devices.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.type})</option>)}
              </select>
            </label>
          )}
          {signed && (
            <div className="row gap-s wrap">
              <Btn kind="ghost" onClick={refreshDevices}>Refresh speakers</Btn>
              {sp.isIOS() && <span className="muted small">On the iPad: open the Spotify app on the LG TV (same account), then press Refresh.</span>}
            </div>
          )}
          {signed && <Btn kind="quiet" onClick={() => { sp.signOut(); location.reload(); }}>Sign out of Spotify</Btn>}
        </div>
      </div>
      {err && <p className="warn">{err}</p>}
      <Btn onClick={start} disabled={busy || !picked.length}>{busy ? 'Getting the songs…' : 'Start Quick Fire Tunes'}</Btn>
    </div>
  );
}

// ---------------- Phone ----------------
function PhoneView({ room, me, api }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  const [artist, setArtist] = useState('');
  const [title, setTitle] = useState('');
  const [lastSong, setLastSong] = useState(-1);
  if (lastSong !== s.i) { setLastSong(s.i); setArtist(''); setTitle(''); }
  if (!me) return null;
  const total = s.scores[me.id] ?? 0;
  const pr = s.progress[me.id] ?? {};
  const mine = room.inputs?.[me.id];

  if (s.stage === 'setup') return <Phone me={me} points={total}><Waiting text="The host is picking the music" /></Phone>;
  if (s.stage === 'final') return <Phone me={me} points={total}><Waiting text="Final scores on the TV" /></Phone>;
  const song = s.songs[s.i];
  if (s.stage === 'reveal') {
    const got = s.delta[me.id];
    return (
      <Phone me={me} points={total}>
        <div className={`result ${got ? 'result-good' : 'result-bad'}`}>
          <p className="display big">{got ? `+${got}` : 'Missed it'}</p>
          <p><b>{displayTitle(song.title)}</b><br />{song.artists.join(', ')}</p>
        </div>
      </Phone>
    );
  }
  if (pr.locked !== undefined) return <Phone me={me} points={total}><Waiting text={`Got it in ${STEPS[pr.locked]}s! Waiting for the others`} /></Phone>;

  const sent = mine?.i === s.i && mine?.step === s.step;
  return (
    <Phone me={me} points={total}>
      <div className="qf-phone-head">
        <span className="tag">Song {s.i + 1} · {s.playing ? 'listen…' : s.stage === 'clip' ? 'get ready' : 'guess now'}</span>
        <span className="display big">{STEPS[s.step]} {STEPS[s.step] === 1 ? 'second' : 'seconds'}</span>
        <span className="muted">Worth {PTS[s.step]} points now</span>
      </div>
      {sent ? (
        <Waiting text="Locked in. Listen for the next clip" />
      ) : (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); api.submit(me.id, { i: s.i, step: s.step, artist: pr.artist ? '' : artist.trim(), title: pr.title ? '' : title.trim() }); }}>
          {pr.artist ? <p className="tick">✓ You’ve got the artist. Now the song!</p> : (
            <label className="field"><span>Artist</span><input value={artist} onChange={(e) => setArtist(e.target.value)} placeholder="Who sings it?" autoComplete="off" autoCapitalize="none" /></label>
          )}
          {pr.title ? <p className="tick">✓ You’ve got the song. Now the artist!</p> : (
            <label className="field"><span>Song</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What’s it called?" autoComplete="off" autoCapitalize="none" /></label>
          )}
          <p className="muted small">Spelling doesn’t need to be perfect. One right gets you {PARTIAL} points if you can’t get both.</p>
          <Btn type="submit" disabled={!artist.trim() && !title.trim()}>Lock it in</Btn>
          <Btn type="button" kind="ghost" onClick={() => api.submit(me.id, { i: s.i, step: s.step, artist: '', title: '' })}>Pass: wait for a longer clip</Btn>
        </form>
      )}
    </Phone>
  );
}

export const quickfire: GameModule = {
  id: 'quickfire', name: 'Quick Fire Tunes', tag: 'Music', blurb: 'Name the song from one second. Then two. Then five.',
  minPlayers: 1, ready: true, create, Host, Phone: PhoneView,
};

