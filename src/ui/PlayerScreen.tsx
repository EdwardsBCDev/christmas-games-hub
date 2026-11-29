import { useMemo, useState } from 'react';
import { gameById } from '../games/registry';
import { useNow } from '../lib/hooks';
import { COLOURS, myId, playersOf, roomApi, useRoom, type Player } from '../room';
import { Avatar, Btn, Phone, Waiting } from './common';

export function PlayerScreen({ code }: { code: string }) {
  const room = useRoom(code);
  const api = useMemo(() => roomApi(code), [code]);
  const now = useNow(500);
  const id = myId();
  const [editing, setEditing] = useState(false);

  if (room === undefined) return <Phone><Waiting text="Connecting…" /></Phone>;
  if (room === null) return <Phone><p className="display big">No game called {code}</p><Btn onClick={() => (location.href = '/')}>Try another code</Btn></Phone>;
  const players = playersOf(room);
  const me = room.players?.[id];

  if (!me || editing) return <JoinForm code={code} existing={me} taken={players.filter((p) => p.id !== id).map((p) => p.colour)} onDone={(p) => { api.join(p); setEditing(false); }} />;

  const game = gameById(room.gameId);
  if (room.phase === 'game' && game?.Phone) return <game.Phone room={room} players={players} api={api} me={me} now={now} />;

  const cup = room.cup ?? {};
  const rank = [...players].sort((a, b) => (cup[b.id] ?? 0) - (cup[a.id] ?? 0)).findIndex((p) => p.id === id) + 1;
  return (
    <Phone me={me} points={cup[id] ?? 0}>
      <Waiting text="You’re in! Watch the TV" />
      {Object.keys(cup).length > 0 && <p className="center muted">You’re {ordinal(rank)} in the Festive Cup.</p>}
      <Btn kind="quiet" onClick={() => setEditing(true)}>Change name or colour</Btn>
    </Phone>
  );
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function JoinForm({ code, existing, taken, onDone }: { code: string; existing?: Player; taken: string[]; onDone: (p: Player) => void }) {
  const [name, setName] = useState(existing?.name ?? localStorage.getItem('hub-name') ?? '');
  const free = COLOURS.find((c) => !taken.includes(c.hex))?.hex ?? COLOURS[0].hex;
  const [colour, setColour] = useState(existing?.colour ?? free);
  const [kid, setKid] = useState(existing?.kid ?? false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().slice(0, 16);
    if (!n) return;
    localStorage.setItem('hub-name', n);
    onDone({ id: myId(), name: n, colour, kid, joinedAt: existing?.joinedAt ?? Date.now() });
  };
  return (
    <Phone>
      <form className="stack" onSubmit={submit}>
        <div className="center">
          <h1 className="display">Edwards Christmas Games</h1>
          <p className="muted">Joining room <b>{code}</b></p>
        </div>
        <label className="field">
          <span>Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} autoComplete="given-name" autoFocus />
        </label>
        <fieldset className="field">
          <legend>Pick your colour</legend>
          <div className="swatches">
            {COLOURS.map((c) => (
              <button type="button" key={c.hex} aria-label={c.name} aria-pressed={colour === c.hex} className={`swatch ${colour === c.hex ? 'swatch-on' : ''}`} style={{ background: c.hex }} onClick={() => setColour(c.hex)} />
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Playing as</legend>
          <div className="two">
            <button type="button" className={`toggle ${!kid ? 'toggle-on' : ''}`} aria-pressed={!kid} onClick={() => setKid(false)}>Grown-up</button>
            <button type="button" className={`toggle ${kid ? 'toggle-on' : ''}`} aria-pressed={kid} onClick={() => setKid(true)}>Kid (easier questions)</button>
          </div>
        </fieldset>
        <div className="preview">
          <Avatar p={{ name: name || '?', colour }} size={52} />
          <span className="muted">You’ll show up on the TV like this. You only join once for the whole night.</span>
        </div>
        <Btn type="submit" disabled={!name.trim()}>{existing ? 'Save' : 'Join the game'}</Btn>
      </form>
    </Phone>
  );
}
