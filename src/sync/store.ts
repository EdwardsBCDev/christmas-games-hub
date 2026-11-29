import type { Room } from '../room';

/** A patch is a flat map of slash-separated paths to values. `null` deletes. */
export type Patch = Record<string, unknown>;

export interface RoomStore {
  readonly mode: 'firebase' | 'local';
  subscribe(code: string, cb: (room: Room | null) => void): () => void;
  update(code: string, patch: Patch): Promise<void>;
  exists(code: string): Promise<boolean>;
}

/** Apply a flat path patch to a plain object (used by the local store and tests). */
export function applyPatch<T extends object>(obj: T, patch: Patch): T {
  const root: any = structuredClone(obj ?? {});
  for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('/').filter(Boolean);
    let node = root;
    for (let i = 0; i < keys.length - 1; i++) {
      if (typeof node[keys[i]] !== 'object' || node[keys[i]] === null) node[keys[i]] = {};
      node = node[keys[i]];
    }
    const last = keys[keys.length - 1];
    if (value === null || value === undefined) delete node[last];
    else node[last] = structuredClone(value);
  }
  return root;
}
