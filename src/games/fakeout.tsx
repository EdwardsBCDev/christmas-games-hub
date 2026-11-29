import { useState } from 'react';
import { FAKEOUT, type FakeQ } from '../content/fakeout';
import { secondsLeft } from '../lib/hooks';
import { matches, norm, shuffle } from '../lib/match';
import { AnswerStrip, Avatar, Btn, Countdown, Phone, ScoreChips, Waiting } from '../ui/common';
import { FinalScreen, HostBar, addScores, allIn, useOnce, withDefaults } from './shared';
import type { GameModule, GameProps } from './types';

const WRITE_SECS = 45;
const VOTE_SECS = 25;
const ROUNDS = 5;
const FOUND_REAL = 1000;
const PER_FOOL = 500;

interface Opt { id: string; text: string; real?: boolean; by?: string[] }
interface State {
  i: number;
  qs: FakeQ[];
  stage: 'write' | 'vote' | 'reveal' | 'final';
  deadline: number;
  options: Opt[];
  picks: Record<string, string>;
  scores: Record<string, number>;
  delta: Record<string, number>;
}
const D: Partial<State> = { options: [], picks: {}, scores: {}, delta: {} };

function create(): State {
  return { i: 0, qs: shuffle(FAKEOUT).slice(0, ROUNDS), stage: 'write', deadline: Date.now() + WRITE_SECS * 1000, options: [], picks: {}, scores: {}, delta: {} };
}

const isTruth = (q: FakeQ, text: string) => matches(text, [q.answer, ...(q.alts ?? [])]);
const fill = (q: string, ans: string) => q.replace('___', ans);

function Host({ room, players, api, now }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  const inputs = room.inputs ?? {};
  const q = s.qs[s.i];
  const secs = secondsLeft(s.deadline, now);

  const toVote = () => {
    const byText = new Map<string, Opt>();
    for (const p of players) {
      const inp = inputs[p.id];
      if (!inp || inp.i !== s.i || inp.stage !== 'write') continue;
      const key = norm(inp.text);
      if (!key || isTruth(q, inp.text)) continue;
      const existing = byText.get(key);
      if (existing) existing.by!.push(p.id);
      else byText.set(key, { id: `f${byText.size}`, text: String(inp.text).slice(0, 50), by: [p.id] });
    }
    const options = shuffle([{ id: 'real', text: q.answer, real: true }, ...byText.values()]);
    api.setGame({ stage: 'vote', options, deadline: Date.now() + VOTE_SECS * 1000 }, true);
  };
  const reveal = () => {
    const picks: Record<string, string> = {}, delta: Record<string, number> = {};
    for (const p of players) {
      const inp = inputs[p.id];
      if (!inp || inp.i !== s.i || inp.stage !== 'vote') continue;
      picks[p.id] = inp.pick;
      const opt = s.options.find((o) => o.id === inp.pick);
      if (!opt) continue;
      if (opt.real) delta[p.id] = (delta[p.id] ?? 0) + FOUND_REAL;
      else for (const author of opt.by ?? []) if (author !== p.id) delta[author] = (delta[author] ?? 0) + PER_FOOL;
    }
    api.setGame({ stage: 'reveal', picks, delta, scores: addScores(s.scores, delta) });
  };
  // Voters are everyone; you can't pick your own fake, so all players can always vote
  useOnce(`vote-${s.i}`, s.stage === 'write' && (secs === 0 || allIn(players, inputs)), toVote);
  useOnce(`reveal-${s.i}`, s.stage === 'vote' && (secs === 0 || allIn(players, inputs)), reveal);

  const next = () => {
    if (s.i + 1 >= s.qs.length) api.setGame({ stage: 'final' });
    else api.setGame({ i: s.i + 1, stage: 'write', deadline: Date.now() + WRITE_SECS * 1000, options: null, picks: null, delta: null }, true);
  };

  if (s.stage === 'final') return <FinalScreen title="Master bluffers" scores={s.scores} players={players} api={api} room={room} now={now} />;
  const byId = Object.fromEntries(players.map((p) => [p.id, p]));
  const total = s.stage === 'write' ? WRITE_SECS : VOTE_SECS;

  return (
    <div className="stack">
      <div className="row between">
        <span className="tag">Fake Out · {s.i + 1} of {s.qs.length}</span>
        {(s.stage === 'write' || s.stage === 'vote') && <Countdown secs={secs} total={total} />}
      </div>
      <h2 className="display question">{s.stage === 'reveal' ? fill(q.q, q.answer) : q.q}</h2>
      {s.stage === 'write' && <p className="muted">Write a fake answer on your phone that others will believe.</p>}
      {s.stage === 'vote' && <p className="muted">Which one is true? Vote on your phone.</p>}
      {(s.stage === 'vote' || s.stage === 'reveal') && (
        <div className="options">
          {s.options.map((o) => {
            const pickers = Object.entries(s.picks).filter(([, v]) => v === o.id).map(([id]) => byId[id]).filter(Boolean);
            return (
              <div key={o.id} className={`option ${s.stage === 'reveal' ? (o.real ? 'option-right' : 'option-dim') : ''}`}>
                <span className="grow">{o.text}</span>
                {s.stage === 'reveal' && (
                  <span className="row gap-s">
                    {pickers.map((p) => <Avatar key={p.id} p={p} size={28} />)}
                    {!o.real && <span className="muted small">by {(o.by ?? []).map((id) => byId[id]?.name).join(' & ')}</span>}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
      {(s.stage === 'write' || s.stage === 'vote') && <AnswerStrip players={players} inputs={inputs} />}
      {s.stage === 'reveal' && <ScoreChips players={players} scores={s.scores} delta={s.delta} />}
      <HostBar onQuit={api.quit}>
        {s.stage === 'write' && <Btn kind="ghost" onClick={toVote}>Start voting now</Btn>}
        {s.stage === 'vote' && <Btn kind="ghost" onClick={reveal}>Reveal now</Btn>}
        {s.stage === 'reveal' && <Btn onClick={next}>{s.i + 1 >= s.qs.length ? 'Final scores' : 'Next one'}</Btn>}
      </HostBar>
    </div>
  );
}

function PhoneView({ room, me, api }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  const [text, setText] = useState('');
  const [warn, setWarn] = useState('');
  if (!me) return null;
  const q = s.qs[s.i];
  const mine = room.inputs?.[me.id];
  const total = s.scores[me.id] ?? 0;
  if (s.stage === 'final') return <Phone me={me} points={total}><Waiting text="Final scores on the TV" /></Phone>;
  if (s.stage === 'reveal') {
    const got = s.delta[me.id];
    const pickedReal = s.options.find((o) => o.id === s.picks[me.id])?.real;
    return (
      <Phone me={me} points={total}>
        <div className={`result ${got ? 'result-good' : 'result-bad'}`}>
          <p className="display big">{got ? `+${got}` : 'Fooled!'}</p>
          <p>{pickedReal ? 'You found the truth.' : `It was “${q.answer}”.`}</p>
        </div>
      </Phone>
    );
  }
  if (s.stage === 'write') {
    return (
      <Phone me={me} points={total}>
        <p className="tag">Fake Out · {s.i + 1} of {s.qs.length}</p>
        <h2 className="display">{q.q}</h2>
        {mine?.i === s.i ? (
          <Waiting text="Fake submitted" />
        ) : (
          <form className="stack" onSubmit={(e) => {
            e.preventDefault();
            const t = text.trim();
            if (!t) return;
            if (isTruth(q, t)) { setWarn('That’s actually the real answer! Write a fake one instead.'); return; }
            api.submit(me.id, { i: s.i, stage: 'write', text: t }); setText(''); setWarn('');
          }}>
            <label className="field">
              <span>Your fake answer</span>
              <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" maxLength={50} autoFocus />
            </label>
            {warn && <p className="warn">{warn}</p>}
            <Btn type="submit" disabled={!text.trim()}>Submit fake</Btn>
          </form>
        )}
      </Phone>
    );
  }
  // vote
  const choices = s.options.filter((o) => !(o.by ?? []).includes(me.id));
  return (
    <Phone me={me} points={total}>
      <p className="tag">Which one is true?</p>
      <h2 className="display">{q.q}</h2>
      {mine?.i === s.i && mine?.stage === 'vote' ? (
        <Waiting text="Vote cast" />
      ) : (
        <div className="phone-options">
          {choices.map((o, k) => (
            <button key={o.id} className={`phone-option po-${k % 4}`} onClick={() => api.submit(me.id, { i: s.i, stage: 'vote', pick: o.id })}>{o.text}</button>
          ))}
        </div>
      )}
    </Phone>
  );
}

export const fakeout: GameModule = {
  id: 'fake', name: 'Fake Out', tag: 'Bluffing', blurb: 'Write a believable fake answer, then spot the real one.',
  minPlayers: 3, ready: true, create, Host, Phone: PhoneView,
};
