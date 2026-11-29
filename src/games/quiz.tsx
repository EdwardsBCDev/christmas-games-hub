import { QUIZ, type QuizQ } from '../content/quiz';
import { secondsLeft } from '../lib/hooks';
import { shuffle } from '../lib/match';
import { AnswerStrip, Avatar, Btn, Countdown, Phone, ScoreList, Waiting } from '../ui/common';
import { FinalScreen, HostBar, addScores, allIn, useArrivals, useOnce, withDefaults } from './shared';
import type { GameModule, GameProps } from './types';

const SECS = 20;
const ROUNDS = 10;
const LETTERS = ['A', 'B', 'C', 'D'];

interface Q { q: string; options: string[]; a: number; cat: string; note?: string }
interface State {
  i: number;
  rounds: { g: Q; e: Q }[];
  stage: 'question' | 'reveal' | 'final';
  deadline: number;
  scores: Record<string, number>;
  delta: Record<string, number>;
}

function prep(q: QuizQ): Q {
  const order = shuffle([0, 1, 2, 3]);
  return { q: q.q, cat: q.cat, note: q.note ?? '', options: order.map((k) => q.options[k]), a: order.indexOf(q.a) };
}

function create(): State {
  const christmasFirst = (xs: QuizQ[]) => shuffle(xs).sort((a, b) => Number(b.cat === 'Christmas') - Number(a.cat === 'Christmas') || Math.random() - 0.5);
  // Half Christmas, half everything else, mixed together
  const g = christmasFirst(QUIZ.grown);
  const grown = shuffle([...g.filter((q) => q.cat === 'Christmas').slice(0, ROUNDS / 2), ...g.filter((q) => q.cat !== 'Christmas').slice(0, ROUNDS / 2)]);
  const easy = shuffle(QUIZ.easy).slice(0, ROUNDS);
  return { i: 0, rounds: grown.map((q, i) => ({ g: prep(q), e: prep(easy[i % easy.length]) })), stage: 'question', deadline: Date.now() + SECS * 1000, scores: {}, delta: {} };
}

function Host({ room, players, api, now }: GameProps) {
  const s = withDefaults<State>(room.game, { scores: {}, delta: {} });
  const inputs = room.inputs ?? {};
  const round = s.rounds[s.i];
  const arrivals = useArrivals(`${s.i}`, inputs);
  const secs = secondsLeft(s.deadline, now);
  const hasKids = players.some((p) => p.kid);

  const reveal = () => {
    const delta: Record<string, number> = {};
    for (const p of players) {
      const inp = inputs[p.id];
      const q = p.kid ? round.e : round.g;
      if (inp && inp.i === s.i && inp.choice === q.a) {
        const took = ((arrivals.at[p.id] ?? Date.now()) - arrivals.start) / 1000;
        delta[p.id] = 500 + Math.round(500 * Math.max(0, 1 - took / SECS));
      }
    }
    api.setGame({ stage: 'reveal', delta, scores: addScores(s.scores, delta) });
  };
  useOnce(`reveal-${s.i}`, s.stage === 'question' && (secs === 0 || allIn(players, inputs)), reveal);

  const next = () => {
    if (s.i + 1 >= s.rounds.length) api.setGame({ stage: 'final' });
    else api.setGame({ i: s.i + 1, stage: 'question', deadline: Date.now() + SECS * 1000, delta: {} }, true);
  };

  if (s.stage === 'final') return <FinalScreen title="Quiz champions" scores={s.scores} players={players} api={api} room={room} now={now} />;

  return (
    <div className="stack">
      <div className="row between">
        <span className="tag">{round.g.cat} · Question {s.i + 1} of {s.rounds.length}</span>
        {s.stage === 'question' && <Countdown secs={secs} total={SECS} />}
      </div>
      <h2 className="display question">{round.g.q}</h2>
      {hasKids && s.stage === 'question' && <p className="muted">Kids have their own question on their phones.</p>}
      <div className="options">
        {round.g.options.map((o, k) => (
          <div key={k} className={`option ${s.stage === 'reveal' ? (k === round.g.a ? 'option-right' : 'option-dim') : ''}`}>
            <span className="letter">{LETTERS[k]}</span>
            <span>{o}</span>
          </div>
        ))}
      </div>
      {s.stage === 'question' && <AnswerStrip players={players} inputs={inputs} />}
      {s.stage === 'reveal' && (
        <div className="split">
          <div className="panel">
            {round.g.note && <p>{round.g.note}</p>}
            {hasKids && <p className="muted">Kids’ question: {round.e.q} <b>{round.e.options[round.e.a]}</b></p>}
            <div className="row gap-s wrap">
              {players.filter((p) => s.delta[p.id]).map((p) => (
                <span key={p.id} className="chip chip-on"><Avatar p={p} size={28} /> {p.name} +{s.delta[p.id]}</span>
              ))}
              {!players.some((p) => s.delta[p.id]) && <span className="muted">Nobody got that one.</span>}
            </div>
          </div>
          <div className="panel"><ScoreList players={players} scores={s.scores} delta={s.delta} /></div>
        </div>
      )}
      <HostBar onQuit={api.quit}>
        {s.stage === 'question' && <Btn kind="ghost" onClick={reveal}>Reveal now</Btn>}
        {s.stage === 'reveal' && <Btn onClick={next}>{s.i + 1 >= s.rounds.length ? 'Final scores' : 'Next question'}</Btn>}
      </HostBar>
    </div>
  );
}

function PhoneView({ room, me, api }: GameProps) {
  const s = withDefaults<State>(room.game, { scores: {}, delta: {} });
  if (!me) return null;
  const round = s.rounds[s.i];
  const q = me.kid ? round.e : round.g;
  const mine = room.inputs?.[me.id];
  const total = s.scores[me.id] ?? 0;

  if (s.stage === 'final') return <Phone me={me} points={total}><Waiting text="Final scores on the TV" /></Phone>;
  if (s.stage === 'reveal') {
    const got = s.delta[me.id];
    return (
      <Phone me={me} points={total}>
        <div className={`result ${got ? 'result-good' : 'result-bad'}`}>
          <p className="display big">{got ? `+${got}` : 'Not this time'}</p>
          <p>The answer was <b>{q.options[q.a]}</b></p>
        </div>
      </Phone>
    );
  }
  return (
    <Phone me={me} points={total}>
      <p className="tag">Question {s.i + 1} of {s.rounds.length}</p>
      {me.kid && <h2 className="display">{q.q}</h2>}
      {!me.kid && <p className="muted">Question on the TV</p>}
      {mine?.i === s.i ? (
        <Waiting text="Locked in" />
      ) : (
        <div className="phone-options">
          {q.options.map((o, k) => (
            <button key={k} className={`phone-option po-${k}`} onClick={() => api.submit(me.id, { i: s.i, choice: k })}>
              <span className="letter">{LETTERS[k]}</span> {o}
            </button>
          ))}
        </div>
      )}
    </Phone>
  );
}

export const quiz: GameModule = {
  id: 'quiz', name: 'Family Quiz', tag: 'Quiz', blurb: 'Ten questions, half of them Christmas. Kids get easier ones.',
  minPlayers: 1, ready: true, create, Host, Phone: PhoneView,
};
