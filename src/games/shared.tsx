import { useEffect, useRef } from 'react';
import type { Player } from '../room';
import { Btn, ScoreList } from '../ui/common';
import type { GameProps } from './types';

/** Runs fn once per `key`, the first time `cond` is true. Used by the TV to auto-advance. */
export function useOnce(key: string, cond: boolean, fn: () => void) {
  const done = useRef('');
  useEffect(() => {
    if (cond && done.current !== key) {
      done.current = key;
      fn();
    }
  });
}

/** Host-side arrival times for answers, so speed bonuses don't depend on phone clocks. */
export function useArrivals(stepKey: string, inputs: Record<string, unknown>) {
  const ref = useRef<{ key: string; at: Record<string, number>; start: number }>({ key: '', at: {}, start: Date.now() });
  if (ref.current.key !== stepKey) ref.current = { key: stepKey, at: {}, start: Date.now() };
  for (const id of Object.keys(inputs)) if (!(id in ref.current.at)) ref.current.at[id] = Date.now();
  return ref.current;
}

export function addScores(a: Record<string, number> = {}, b: Record<string, number>) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
  return out;
}

export function allIn(players: Player[], inputs: Record<string, unknown>, filter?: (p: Player) => boolean) {
  const need = players.filter(filter ?? (() => true));
  return need.length > 0 && need.every((p) => inputs[p.id] !== undefined);
}

export function FinalScreen({ title, scores, players, api, room }: GameProps & { title: string; scores: Record<string, number> }) {
  return (
    <div className="stack center">
      <h2 className="display huge">{title}</h2>
      <div className="panel w-md">
        <ScoreList players={players} scores={scores} />
      </div>
      <Btn onClick={() => api.finish(room, scores)}>Add to the Festive Cup and back to the lobby</Btn>
    </div>
  );
}

export function HostBar({ children, onQuit }: { children?: React.ReactNode; onQuit: () => void }) {
  return (
    <div className="host-bar">
      <div className="row gap-m">{children}</div>
      <Btn kind="quiet" onClick={() => { if (confirm('End this game and go back to the lobby? Scores from this game won’t count.')) onQuit(); }}>End game</Btn>
    </div>
  );
}

/** Firebase drops empty objects, so fill in defaults whenever we read game state. */
export function withDefaults<T>(game: unknown, defaults: Partial<T>): T {
  return { ...defaults, ...(game as object) } as T;
}
