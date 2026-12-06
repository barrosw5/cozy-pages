import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { parseFirebaseConfig } from "./firebaseConfig";

const useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

/** A app Firebase, criada uma só vez (o Next pode carregar este módulo várias vezes). */
function createApp() {
  if (getApps().length > 0) return getApp();

  // As variáveis têm de ser lidas por nome, senão o Next não as injeta no browser.
  return initializeApp(
    parseFirebaseConfig({
      NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID:
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }),
  );
}

const alreadyInitialized = getApps().length > 0;
export const app = createApp();

/** Autenticação. Nos emuladores liga-se ao emulador de Auth (porta 9099). */
export const auth = getAuth(app);

/**
 * Firestore. No browser guarda uma cache local (funciona offline e entre
 * separadores); no servidor usa a versão simples, sem cache.
 */
export const db =
  alreadyInitialized || typeof window === "undefined"
    ? getFirestore(app)
    : initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });

if (useEmulators && !alreadyInitialized) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", {
    disableWarnings: true,
  });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
