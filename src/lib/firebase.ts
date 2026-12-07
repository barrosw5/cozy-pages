import { getApp, getApps, initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { appCheckSiteKey } from "./appCheck";
import { parseFirebaseConfig } from "./firebaseConfig";

type FirebaseServices = {
  app: ReturnType<typeof getApp>;
  auth: ReturnType<typeof getAuth>;
  db: ReturnType<typeof getFirestore>;
};

// Stored on globalThis: Next reloads modules in development, and Firestore and the emulators can only be set up once.
const globalForFirebase = globalThis as typeof globalThis & {
  __cozyPagesFirebase?: FirebaseServices;
};

/**
 * Returns Firebase (app, Auth and Firestore), creating it on the first call.
 *
 * It is lazy on purpose: it only reads the config when someone uses it, so
 * importing this module (for example during the build) never fails because of
 * missing environment variables.
 *
 * In the browser Firestore keeps a local cache (it works offline and across
 * tabs). With `NEXT_PUBLIC_USE_EMULATORS=true` it connects to the emulators. With
 * `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` set (and no emulators) it starts App Check.
 *
 * @returns The Firebase services, always the same objects.
 * @throws Error if the Firebase config is missing (see `.env.example`).
 */
export function getFirebase(): FirebaseServices {
  const existing = globalForFirebase.__cozyPagesFirebase;
  if (existing) return existing;

  // The variables must be read by name, or Next does not inject them in the browser.
  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp(
          parseFirebaseConfig({
            NEXT_PUBLIC_FIREBASE_API_KEY:
              process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
            NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
              process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            NEXT_PUBLIC_FIREBASE_PROJECT_ID:
              process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            NEXT_PUBLIC_FIREBASE_APP_ID:
              process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
          }),
        );

  // App Check, before Auth and Firestore are used, so every request they make carries its proof.
  const siteKey = appCheckSiteKey({
    siteKey: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
    emulators: process.env.NEXT_PUBLIC_USE_EMULATORS === "true",
    browser: typeof window !== "undefined",
  });
  if (siteKey) {
    if (process.env.NODE_ENV === "development") {
      // On localhost reCAPTCHA does not answer: a debug token (printed in the console) is registered in the Firebase console instead.
      (
        globalThis as typeof globalThis & {
          FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean;
        }
      ).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }

  const auth = getAuth(app);
  const db =
    typeof window === "undefined"
      ? getFirestore(app)
      : initializeFirestore(app, {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager(),
          }),
        });

  if (process.env.NEXT_PUBLIC_USE_EMULATORS === "true") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }

  globalForFirebase.__cozyPagesFirebase = { app, auth, db };
  return globalForFirebase.__cozyPagesFirebase;
}
