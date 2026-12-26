import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { writeStored } from "@/lib/browserStorage";

const workingStorage = globalThis.localStorage;
let warnings: ReturnType<typeof spyOn>;

function setStorage(get: () => Storage): void {
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get });
}

beforeEach(() => {
  warnings = spyOn(console, "warn").mockImplementation(() => {});
  setStorage(() => { throw new Error("NS_ERROR_FAILURE"); });
});

afterEach(() => {
  cleanup();
  setStorage(() => workingStorage);
  warnings.mockRestore();
});

function ThemeName(): React.ReactElement {
  return <p>{useTheme().theme}</p>;
}

function SignInState(): React.ReactElement {
  const { user, loading } = useAuth();
  return <p>{loading ? "loading" : user ? "signed in" : "signed out"}</p>;
}

test("broken storage gives the dark theme", () => {
  render(<ThemeProvider><ThemeName /></ThemeProvider>);
  expect(screen.getByText("dark")).toBeTruthy();
});

test("broken storage leaves the visitor signed out", async () => {
  render(<AuthProvider><SignInState /></AuthProvider>);
  expect(await screen.findByText("signed out")).toBeTruthy();
});

test("a failed write returns false", () => {
  expect(writeStored("auth_token", "token")).toBe(false);
});
