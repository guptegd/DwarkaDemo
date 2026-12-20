import "server-only";
import type { FullText, Label, ListItem, Preview, Query, User } from "../types.ts";
import { demo } from "./demo.ts";
import { live } from "./live.ts";

export type AuthResult = { error?: string };
export type Backend = {
  user(): Promise<User | null>;
  preview(q: Query): Promise<Preview>;
  list(q: Query): Promise<ListItem[]>;
  read(slug: string): Promise<FullText | null>;
  labels(): Promise<Label[]>;
  signUp(name: string, email: string, password: string, next: string): Promise<AuthResult>;
  logIn(email: string, password: string): Promise<AuthResult>;
  logOut(): Promise<void>;
  sendReset(email: string): Promise<AuthResult>;
  setPassword(password: string): Promise<AuthResult>;
  deleteAccount(): Promise<AuthResult>;
};

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

// Demo mode has no real accounts. It runs on your own computer without keys.
// A live site never falls back to it unless DEMO_MODE=1 is set on purpose.
export const isDemo = !configured && (process.env.NODE_ENV !== "production" || process.env.DEMO_MODE === "1");

export function backend(): Backend {
  if (configured) return live;
  if (isDemo) return demo;
  throw new Error("Add the Supabase values from .env.example before running the live site.");
}
