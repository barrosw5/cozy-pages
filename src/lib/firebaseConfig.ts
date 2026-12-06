import { z } from "zod";

const firebaseConfigSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  appId: z.string().min(1),
});

export type FirebaseConfig = z.infer<typeof firebaseConfigSchema>;

/** Variáveis de ambiente que o Next injeta no browser (têm de ser lidas por nome). */
export type FirebaseEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY?: string | undefined;
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?: string | undefined;
  NEXT_PUBLIC_FIREBASE_PROJECT_ID?: string | undefined;
  NEXT_PUBLIC_FIREBASE_APP_ID?: string | undefined;
};

/**
 * Valida a configuração do Firebase que vem das variáveis de ambiente.
 *
 * @param env - As variáveis `NEXT_PUBLIC_FIREBASE_*`.
 * @returns A configuração pronta para `initializeApp`.
 * @throws Error se faltar alguma variável, a dizer qual.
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
      `Configuração do Firebase em falta ou inválida: ${missing.join(", ")}. Vê o .env.example.`,
    );
  }

  return result.data;
}
