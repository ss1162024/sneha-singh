import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;

try {
  if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId) {
    appInstance = getApps().length ? getApp() : initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
  }
} catch (err) {
  console.error('Firebase initialization skipped:', err);
}

export const auth = authInstance;
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  if (!authInstance) {
    throw new Error('Google Sign-In is unavailable in this environment.');
  }
  return signInWithPopup(authInstance, googleAuthProvider);
};

export const logOutFirebase = async () => {
  if (!authInstance) return;
  try {
    await signOut(authInstance);
  } catch (err) {
    console.error('Firebase sign-out warning:', err);
  }
};

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  if (!authInstance) {
    callback(null);
    return () => {};
  }
  try {
    return authInstance.onAuthStateChanged(callback, () => {
      callback(null);
    });
  } catch {
    callback(null);
    return () => {};
  }
}

export async function getFirebaseIdTokenOrNull(): Promise<string | null> {
  if (!authInstance) return null;
  try {
    await Promise.race([
      authInstance.authStateReady(),
      new Promise<void>((resolve) => setTimeout(resolve, 2000)),
    ]);
    const user = authInstance.currentUser;
    if (!user) return null;
    return await user.getIdToken();
  } catch {
    return null;
  }
}
