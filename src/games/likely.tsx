import { LIKELY } from '../content/likely';
import { secondsLeft } from '../lib/hooks';
import { shuffle } from '../lib/match';
import { AnswerStrip, Avatar, Btn, Countdown, Phone, Waiting } from '../ui/common';
import { FinalScreen, HostBar, addScores, allIn, useOnce, withDefaults } from './shared';
import type { GameModule, GameProps } from './types';

const SECS = 20;
const ROUNDS = 8;
const AGREE = 300;

interface State {
  i: number;
  prompts: string[];
  stage: 'vote' | 'reveal' | 'final';
  deadline: number;
  tally: Record<string, number>;
  top: string[];
  scores: Record<string, number>;
  delta: Record<string, number>;
}
const D: Partial<State> = { tally: {}, top: [], scores: {}, delta: {} };

function create(): State {
  return { i: 0, prompts: shuffle(LIKELY).slice(0, ROUNDS), stage: 'vote', deadline: Date.now() + SECS * 1000, tally: {}, top: [], scores: {}, delta: {} };
}

function Host({ room, players, api, now }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  const inputs = room.inputs ?? {};
  const secs = secondsLeft(s.deadline, now);

  const reveal = () => {
    const tally: Record<string, number> = {};
    for (const p of players) {
      const v = inputs[p.id];
      if (v && v.i === s.i && v.who) tally[v.who] = (tally[v.who] ?? 0) + 1;
    }
    const max = Math.max(0, ...Object.values(tally));
    const top = max ? Object.keys(tally).filter((id) => tally[id] === max) : [];
    const delta: Record<string, number> = {};
    for (const p of players) if (top.includes(inputs[p.id]?.who)) delta[p.id] = AGREE;
    api.setGame({ stage: 'reveal', tally, top, delta, scores: addScores(s.scores, delta) });
  };
  useOnce(`reveal-${s.i}`, s.stage === 'vote' && (secs === 0 || allIn(players, inputs)), reveal);

  const next = () => {
    if (s.i + 1 >= s.prompts.length) api.setGame({ stage: 'final' });
    else api.setGame({ i: s.i + 1, stage: 'vote', deadline: Date.now() + SECS * 1000, tally: null, top: null, delta: null }, true);
  };

  if (s.stage === 'final') return <FinalScreen title="Most in tune with the room" scores={s.scores} players={players} api={api} room={room} now={now} />;
  const ranked = [...players].sort((a, b) => (s.tally[b.id] ?? 0) - (s.tally[a.id] ?? 0));
  const maxVotes = Math.max(1, ...Object.values(s.tally));
  const winners = players.filter((p) => s.top.includes(p.id));

  return (
    <div className="stack">
      <div className="row between">
        <span className="tag">Most Likely To · {s.i + 1} of {s.prompts.length}</span>
        {s.stage === 'vote' && <Countdown secs={secs} total={SECS} />}
      </div>
      <h2 className="display question">Who’s most likely to {s.prompts[s.i]}?</h2>
      {s.stage === 'vote' && <AnswerStrip players={players} inputs={inputs} />}
      {s.stage === 'reveal' && (
        <div className="split">
          <div className="stack center">
            <p className="muted">The room says…</p>
            <div className="row gap-m wrap center">
              {winners.map((p) => (
                <div key={p.id} className="stack center gap-s winner"><Avatar p={p} size={140} /><span className="display big">{p.name}</span></div>
              ))}
              {!winners.length && <span className="display big">Nobody voted!</span>}
            </div>
          </div>
          <div className="panel">
            {ranked.map((p) => (
              <div key={p.id} className="bar-row">
                <Avatar p={p} size={36} />
                <span className="bar-name">{p.name}</span>
                <span className="bar"><span style={{ width: `${((s.tally[p.id] ?? 0) / maxVotes) * 100}%`, background: p.colour }} /></span>
                <span className="display">{s.tally[p.id] ?? 0}</span>
              </div>
            ))}
            <p className="muted">Everyone who voted with the room gets {AGREE} points.</p>
          </div>
        </div>
      )}
      <HostBar onQuit={api.quit}>
        {s.stage === 'vote' && <Btn kind="ghost" onClick={reveal}>Reveal now</Btn>}
        {s.stage === 'reveal' && <Btn onClick={next}>{s.i + 1 >= s.prompts.length ? 'Final scores' : 'Next one'}</Btn>}
      </HostBar>
    </div>
  );
}

function PhoneView({ room, me, players, api }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  if (!me) return null;
  const mine = room.inputs?.[me.id];
  const total = s.scores[me.id] ?? 0;
  if (s.stage === 'final') return <Phone me={me} points={total}><Waiting text="Final scores on the TV" /></Phone>;
  if (s.stage === 'reveal') {
    const got = s.delta[me.id];
    return (
      <Phone me={me} points={total}>
        <div className={`result ${got ? 'result-good' : 'result-bad'}`}>
          <p className="display big">{got ? `+${got}` : 'You went your own way'}</p>
          {s.top.includes(me.id) && <p>The room picked you!</p>}
        </div>
      </Phone>
    );
  }
  return (
    <Phone me={me} points={total}>
      <p className="tag">Most Likely To · {s.i + 1} of {s.prompts.length}</p>
      <h2 className="display">Who’s most likely to {s.prompts[s.i]}?</h2>
      <p className="muted">Your vote is secret.</p>
      {mine?.i === s.i ? (
        <Waiting text="Vote cast" />
      ) : (
        <div className="vote-grid">
          {players.map((p) => (
            <button key={p.id} className="vote-card" onClick={() => api.submit(me.id, { i: s.i, who: p.id })}>
              <Avatar p={p} size={56} />
              <span>{p.id === me.id ? `${p.name} (you)` : p.name}</span>
            </button>
          ))}
        </div>
      )}
    </Phone>
  );
}

export const likely: GameModule = {
  id: 'likely', name: 'Most Likely To', tag: 'Party', blurb: 'Vote in secret for who fits. Score by agreeing with the room.',
  minPlayers: 3, ready: true, create, Host, Phone: PhoneView,
};
