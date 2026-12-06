import { describe, expect, it } from "vitest";
import { parseFirebaseConfig } from "./firebaseConfig";

const validEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY: "key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "example.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "example",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:abc",
};

describe("parseFirebaseConfig", () => {
  it("returns the config when everything is filled in", () => {
    expect(parseFirebaseConfig(validEnv)).toEqual({
      apiKey: "key",
      authDomain: "example.firebaseapp.com",
      projectId: "example",
      appId: "1:123:web:abc",
    });
  });

  it("names the missing variable", () => {
    expect(() =>
      parseFirebaseConfig({ ...validEnv, NEXT_PUBLIC_FIREBASE_APP_ID: "" }),
    ).toThrow("appId");
  });

  it("fails when a variable is not even defined", () => {
    expect(() =>
      parseFirebaseConfig({
        ...validEnv,
        NEXT_PUBLIC_FIREBASE_API_KEY: undefined,
      }),
    ).toThrow("apiKey");
  });
});
