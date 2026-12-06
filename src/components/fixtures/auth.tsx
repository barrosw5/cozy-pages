import type { Decorator } from "@storybook/nextjs-vite";
import { AuthContext, type AuthContextValue } from "@/hooks/useAuth";
import type { AuthState } from "@/lib/authUser";

export const signedInState: AuthState = {
  status: "signedIn",
  user: {
    uid: "example-uid-123",
    email: "ana@example.com",
    displayName: "Ana",
  },
};

/** Builds a fake session for a story (it never touches Firebase). */
export function withAuth(
  state: AuthState,
  overrides: Partial<AuthContextValue> = {},
): Decorator {
  const value: AuthContextValue = {
    state,
    signInFailed: false,
    signIn: async () => {},
    signOut: async () => {},
    ...overrides,
  };
  const WithAuth: Decorator = (Story) => (
    <AuthContext value={value}>
      <Story />
    </AuthContext>
  );
  return WithAuth;
}
