import { useEffect, useState } from 'react';
import { store } from './sync';
import type { Patch } from './sync/store';

export interface Player {
  id: string;
  name: string;
  colour: string;
  kid: boolean;
  joinedAt: number;
}

export interface Room {
  code: string;
  createdAt: number;
  phase: 'lobby' | 'game';
  gameId?: string;
  /** Bumped every time a game starts, so phones can ignore stale input. */
  gameRun?: number;
  players?: Record<string, Player>;
  /** Festive Cup: points added up across every game tonight. */
  cup?: Record<string, number>;
  game?: any;
  /** Each phone's answer for the current step, keyed by player id. Cleared on every step. */
  inputs?: Record<string, any>;
  lastResult?: { gameId: string; points: Record<string, number>; at: number };
}

export const COLOURS = [
  { hex: '#F2B84B', name: 'Gold' },
  { hex: '#E8545C', name: 'Holly red' },
  { hex: '#3DBB8C', name: 'Pine green' },
  { hex: '#8FB8FF', name: 'Ice blue' },
  { hex: '#F59E7A', name: 'Peach' },
  { hex: '#C9A8FF', name: 'Lilac' },
  { hex: '#7FD6E8', name: 'Frost' },
  { hex: '#F7A8C8', name: 'Candy' },
];

const WORDS = ['SNOW', 'STAR', 'BELL', 'FROST', 'HOLLY', 'ELF', 'JOY', 'TREE', 'GIFT', 'SANTA', 'MINCE', 'CAROL', 'ROBIN', 'FIRE', 'COCOA', 'PUD', 'TOYS', 'SKATE'];

export async function createRoom(): Promise<string> {
  let code = '';
  for (let i = 0; i < 30; i++) {
    const candidate = i < 20 ? WORDS[Math.floor(Math.random() * WORDS.length)] : randomLetters(4);
    if (!(await store.exists(candidate))) { code = candidate; break; }
  }
  if (!code) code = randomLetters(5);
  await store.update(code, { code, createdAt: Date.now(), phase: 'lobby' });
  return code;
}

function randomLetters(n: number) {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join('');
}

export function normaliseCode(s: string) {
  return s.toUpperCase().replace(/[^A-Z]/g, '');
}

export function myId(): string {
  // Real phones keep their id across reloads. In local test mode every tab is its own "phone".
  const box = store.mode === 'local' ? sessionStorage : localStorage;
  let id = box.getItem('hub-player-id');
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    box.setItem('hub-player-id', id);
  }
  return id;
}

export function useRoom(code: string | null) {
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  useEffect(() => {
    if (!code) return;
    return store.subscribe(code, setRoom);
  }, [code]);
  return room; // undefined = loading, null = no such room
}

export function playersOf(room: Room | null | undefined): Player[] {
  return Object.values(room?.players ?? {}).sort((a, b) => a.joinedAt - b.joinedAt);
}

export const roomApi = (code: string) => ({
  update: (patch: Patch) => store.update(code, patch),
  join: (p: Player) => store.update(code, { [`players/${p.id}`]: p }),
  remove: (id: string) => store.update(code, { [`players/${id}`]: null, [`inputs/${id}`]: null }),
  startGame: (gameId: string, initial: unknown, run: number) =>
    store.update(code, { phase: 'game', gameId, game: initial, inputs: null, gameRun: run }),
  /** Update the current game's state. Pass clearInputs when moving to a new step. */
  setGame: (patch: Patch, clearInputs = false) => {
    const full: Patch = {};
    for (const [k, v] of Object.entries(patch)) full[`game/${k}`] = v;
    if (clearInputs) full.inputs = null;
    return store.update(code, full);
  },
  submit: (playerId: string, data: unknown) => store.update(code, { [`inputs/${playerId}`]: data }),
  finish: (room: Room, points: Record<string, number>) => {
    const patch: Patch = { phase: 'lobby', game: null, inputs: null, gameId: null, lastResult: { gameId: room.gameId, points, at: Date.now() } };
    for (const [id, pts] of Object.entries(points)) patch[`cup/${id}`] = (room.cup?.[id] ?? 0) + Math.round(pts);
    return store.update(code, patch);
  },
  quit: () => store.update(code, { phase: 'lobby', game: null, inputs: null, gameId: null }),
  resetCup: () => store.update(code, { cup: null, lastResult: null }),
});

export type RoomApi = ReturnType<typeof roomApi>;
