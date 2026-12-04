import type {SqlDb} from './db';

// The web preview already uses its AsyncStorage adapter. Exclude the native SQLite package.
export function openNativeDb(): SqlDb {
  throw new Error('Wiqaya uses AsyncStorage on web');
}
