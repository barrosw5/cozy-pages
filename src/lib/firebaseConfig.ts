import { z } from "zod";

const firebaseConfigSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  appId: z.string().min(1),
});

export type FirebaseConfig = z.infer<typeof firebaseConfigSchema>;

/** Environment variables that Next injects in the browser (they must be read by name). */
export type FirebaseEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY?: string | undefined;
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?: string | undefined;
  NEXT_PUBLIC_FIREBASE_PROJECT_ID?: string | undefined;
  NEXT_PUBLIC_FIREBASE_APP_ID?: string | undefined;
};

/**
 * Validates the Firebase config that comes from the environment variables.
 *
 * @param env - The `NEXT_PUBLIC_FIREBASE_*` variables.
 * @returns The config, ready for `initializeApp`.
 * @throws Error if any variable is missing, naming which one.
 */
export function parseFirebaseConfig(env: FirebaseEnv): FirebaseConfig {
  const result = firebaseConfigSchema.safeParse({
    apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });

  if (!result.success) {
    const missing = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Firebase config missing or invalid: ${missing.join(", ")}. See .env.example.`,
    );
  }

  return result.data;
}
