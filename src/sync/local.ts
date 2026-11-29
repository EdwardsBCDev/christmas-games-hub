import type { Room } from '../room';
import { applyPatch, type Patch, type RoomStore } from './store';

/**
 * Local test mode: rooms live in localStorage and changes are broadcast to other tabs.
 * Every tab in the same browser shares rooms, so you can open the TV and a few "phones"
 * side by side on one laptop. It does not work across devices.
 */
const key = (code: string) => `hub-room-${code}`;
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('hub-rooms') : null;
const listeners = new Map<string, Set<(r: Room | null) => void>>();

function read(code: string): Room | null {
  const raw = localStorage.getItem(key(code));
  return raw ? (JSON.parse(raw) as Room) : null;
}
function notify(code: string) {
  const room = read(code);
  listeners.get(code)?.forEach((cb) => cb(room));
}
channel?.addEventListener('message', (e) => notify(String(e.data)));
window.addEventListener('storage', (e) => {
  if (e.key?.startsWith('hub-room-')) notify(e.key.slice('hub-room-'.length));
});

export const localStore: RoomStore = {
  mode: 'local',
  subscribe(code, cb) {
    if (!listeners.has(code)) listeners.set(code, new Set());
    listeners.get(code)!.add(cb);
    cb(read(code));
    return () => listeners.get(code)?.delete(cb);
  },
  async update(code, patch: Patch) {
    const next = applyPatch(read(code) ?? ({} as Room), patch);
    localStorage.setItem(key(code), JSON.stringify(next));
    notify(code);
    channel?.postMessage(code);
  },
  async exists(code) {
    return read(code) !== null;
  },
};
