import { useState } from 'react';
import { SURVEY, type SurveyQ } from '../content/survey';
import { secondsLeft } from '../lib/hooks';
import { matches, shuffle } from '../lib/match';
import { AnswerStrip, Avatar, Btn, Countdown, Phone, ScoreChips, Waiting } from '../ui/common';
import { FinalScreen, HostBar, addScores, allIn, useOnce, withDefaults } from './shared';
import type { GameModule, GameProps } from './types';

const SECS = 30;
const QUESTIONS = 5;
const MULT = 10; // board points x10 so it sits alongside the other games

interface State {
  i: number;
  qs: SurveyQ[];
  stage: 'answer' | 'board' | 'final';
  deadline: number;
  revealed: Record<string, boolean>;
  found: Record<string, string[]>;
  said: Record<string, string>;
  scores: Record<string, number>;
  delta: Record<string, number>;
}
const D: Partial<State> = { revealed: {}, found: {}, said: {}, scores: {}, delta: {} };

function create(): State {
  return { i: 0, qs: shuffle(SURVEY).slice(0, QUESTIONS), stage: 'answer', deadline: Date.now() + SECS * 1000, revealed: {}, found: {}, said: {}, scores: {}, delta: {} };
}

function matchIndex(q: SurveyQ, guess: string) {
  return q.answers.findIndex((a) => matches(guess, [a.text, ...(a.alts ?? [])]));
}

function Host({ room, players, api, now }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  const inputs = room.inputs ?? {};
  const q = s.qs[s.i];
  const secs = secondsLeft(s.deadline, now);

  const toBoard = () => {
    const found: Record<string, string[]> = {}, revealed: Record<string, boolean> = {}, delta: Record<string, number> = {}, said: Record<string, string> = {};
    for (const p of players) {
      const inp = inputs[p.id];
      if (!inp || inp.i !== s.i) continue;
      said[p.id] = String(inp.text).slice(0, 60);
      const k = matchIndex(q, inp.text);
      if (k >= 0) {
        (found[k] ??= []).push(p.id);
        revealed[k] = true;
        delta[p.id] = q.answers[k].pts * MULT;
      }
    }
    api.setGame({ stage: 'board', found, revealed, delta, said, scores: addScores(s.scores, delta) });
  };
  useOnce(`board-${s.i}`, s.stage === 'answer' && (secs === 0 || allIn(players, inputs)), toBoard);

  const next = () => {
    if (s.i + 1 >= s.qs.length) api.setGame({ stage: 'final' });
    else api.setGame({ i: s.i + 1, stage: 'answer', deadline: Date.now() + SECS * 1000, revealed: null, found: null, said: null, delta: null }, true);
  };
  const revealAll = () => api.setGame(Object.fromEntries(q.answers.map((_, k) => [`revealed/${k}`, true])));

  if (s.stage === 'final') return <FinalScreen title="Survey Says winners" scores={s.scores} players={players} api={api} room={room} now={now} />;
  const byId = Object.fromEntries(players.map((p) => [p.id, p]));
  const missed = players.filter((p) => s.said[p.id] && !s.delta[p.id]);

  return (
    <div className="stack">
      <div className="row between">
        <span className="tag">Survey Says · {s.i + 1} of {s.qs.length}</span>
        {s.stage === 'answer' && <Countdown secs={secs} total={SECS} />}
      </div>
      <h2 className="display question">{q.q}</h2>
      <div className="board">
        {q.answers.map((a, k) => {
          const open = s.revealed[k];
          return (
            <div key={k} className={`slot ${open ? 'slot-open' : ''}`}>
              <span className="slot-n display">{k + 1}</span>
              <span className="grow">{open ? a.text : ''}</span>
              {open && <span className="row gap-s">{(s.found[k] ?? []).map((id) => byId[id] && <Avatar key={id} p={byId[id]} size={30} />)}</span>}
              <span className="slot-pts display">{open ? a.pts : ''}</span>
            </div>
          );
        })}
      </div>
      {s.stage === 'answer' && <AnswerStrip players={players} inputs={inputs} />}
      {s.stage === 'board' && missed.length > 0 && (
        <p className="muted">Not on the board: {missed.map((p) => `${p.name} (“${s.said[p.id]}”)`).join(', ')}</p>
      )}
      {s.stage === 'board' && <ScoreChips players={players} scores={s.scores} delta={s.delta} />}
      <HostBar onQuit={api.quit}>
        {s.stage === 'answer' && <Btn kind="ghost" onClick={toBoard}>Show the board now</Btn>}
        {s.stage === 'board' && <Btn kind="ghost" onClick={revealAll}>Reveal the rest</Btn>}
        {s.stage === 'board' && <Btn onClick={next}>{s.i + 1 >= s.qs.length ? 'Final scores' : 'Next question'}</Btn>}
      </HostBar>
    </div>
  );
}

function PhoneView({ room, me, api }: GameProps) {
  const s = withDefaults<State>(room.game, D);
  const [text, setText] = useState('');
  if (!me) return null;
  const q = s.qs[s.i];
  const mine = room.inputs?.[me.id];
  const total = s.scores[me.id] ?? 0;
  if (s.stage === 'final') return <Phone me={me} points={total}><Waiting text="Final scores on the TV" /></Phone>;
  if (s.stage === 'board') {
    const got = s.delta[me.id];
    return (
      <Phone me={me} points={total}>
        <div className={`result ${got ? 'result-good' : 'result-bad'}`}>
          <p className="display big">{got ? `+${got}` : 'Not on the board'}</p>
          {s.said[me.id] && <p>You said “{s.said[me.id]}”</p>}
        </div>
      </Phone>
    );
  }
  return (
    <Phone me={me} points={total}>
      <p className="tag">Survey Says · {s.i + 1} of {s.qs.length}</p>
      <h2 className="display">{q.q}</h2>
      {mine?.i === s.i ? (
        <Waiting text="Locked in" />
      ) : (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { api.submit(me.id, { i: s.i, text: text.trim() }); setText(''); } }}>
          <label className="field">
            <span>Your answer</span>
            <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="none" maxLength={60} autoFocus />
          </label>
          <Btn type="submit" disabled={!text.trim()}>Lock it in</Btn>
        </form>
      )}
    </Phone>
  );
}

export const survey: GameModule = {
  id: 'survey', name: 'Survey Says', tag: 'Guessing', blurb: 'Guess the most popular answers. Family Fortunes style.',
  minPlayers: 2, ready: true, create, Host, Phone: PhoneView,
};
