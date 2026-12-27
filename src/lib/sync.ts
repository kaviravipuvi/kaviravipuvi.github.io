// Keep the progress of a signed-in reader equal on all devices: read, merge, write.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, deleteUser, reauthenticateWithPopup, connectAuthEmulator, type User } from 'firebase/auth';
import { getFirestore, doc, runTransaction, deleteDoc, serverTimestamp, connectFirestoreEmulator } from 'firebase/firestore/lite';
import { config } from './firebase';
import { merge, empty } from './merge';
import { readAll, writeAll, clearAll } from './progress';

const app = initializeApp(config), auth = getAuth(app), db = getFirestore(app);
// For tests on this computer: `firebase emulators:start`, and localStorage.emulator = 1. Not part of the published site.
if (import.meta.env.DEV && localStorage.getItem('emulator')) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8088); }
const place = (u: User) => doc(db, 'progress', u.uid);
const flag = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const setFlag = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };

let running: Promise<void> | null = null;
/** One sync at a time. */
export const sync = () => (running ??= run().finally(() => { running = null; }));
async function run() {
  const u = auth.currentUser; if (!u) return;
  // Progress left behind by another account must not be mixed into this one.
  const owner = flag('sync-user'); if (owner && owner !== u.uid) clearAll();
  setFlag('sync-user', u.uid); setFlag('sync-dirty', null);
  try {
    await runTransaction(db, async (t) => {
      const snap = await t.get(place(u)), old = snap.exists() ? snap.data().data as string : '';
      const now = JSON.stringify(merge(empty(), old ? merge(JSON.parse(old), readAll()) : readAll()));
      if (now !== old) t.set(place(u), { data: now, updated: serverTimestamp() });
      return now;
    }).then((now) => {
      // Something may have been clicked in the meantime, so merge once more.
      writeAll(merge(JSON.parse(now), readAll()));
    });
    try { sessionStorage.setItem('synced-at', String(Date.now())); } catch {}
    dispatchEvent(new CustomEvent('sync-state', { detail: 'saved' }));
  } catch (e) { setFlag('sync-dirty', '1'); dispatchEvent(new CustomEvent('sync-state', { detail: (e as any)?.code || String(e) })); throw e; }
}

let wait: ReturnType<typeof setTimeout> | undefined;
const later = (ms: number) => { clearTimeout(wait); wait = setTimeout(() => sync().catch(() => {}), ms); };
addEventListener('progress-changed', () => later(1500));
addEventListener('online', () => later(500));
document.addEventListener('visibilitychange', () => { if (flag('sync-dirty')) later(0); });

/** Calls back with the user, or null, now and after each change. */
export const watch = (fn: (u: User | null) => void) => onAuthStateChanged(auth, (u) => {
  fn(u);
  if (!u) { setFlag('sync-user', null); return; }
  let at = 0; try { at = +(sessionStorage.getItem('synced-at') || 0); } catch {}
  // Always after a new sign-in. Otherwise only if something changed, or after a minute.
  if (flag('sync-user') !== u.uid || flag('sync-dirty') || Date.now() - at > 60000) sync().catch(() => {});
});
export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider());
/** Save first. If saving fails, stay signed in, so that nothing is lost. */
export async function leave() { await sync(); await signOut(auth); clearAll(); setFlag('sync-user', null); setFlag('sync-dirty', null); }
/** Delete the stored progress and the account. The copy in this browser stays. */
export async function remove() {
  const u = auth.currentUser; if (!u) return;
  await reauthenticateWithPopup(u, new GoogleAuthProvider());
  await running?.catch(() => {}); clearTimeout(wait);
  await deleteDoc(place(u)); await deleteUser(u); setFlag('sync-user', null);
}
