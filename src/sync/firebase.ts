import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, update, get } from 'firebase/database';
import type { Room } from '../room';
import type { RoomStore } from './store';

export function createFirebaseStore(): RoomStore {
  const app = initializeApp({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  });
  const db = getDatabase(app);
  return {
    mode: 'firebase',
    subscribe(code, cb) {
      return onValue(ref(db, `hub/${code}`), (snap) => cb((snap.val() as Room) ?? null));
    },
    async update(code, patch) {
      await update(ref(db, `hub/${code}`), patch);
    },
    async exists(code) {
      return (await get(ref(db, `hub/${code}`))).exists();
    },
  };
}
