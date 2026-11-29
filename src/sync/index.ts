import { createFirebaseStore } from './firebase';
import { localStore } from './local';
import type { RoomStore } from './store';

export const store: RoomStore = import.meta.env.VITE_FIREBASE_DATABASE_URL ? createFirebaseStore() : localStore;
