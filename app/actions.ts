"use server";
import { redirect } from "next/navigation";
import { backend } from "@/lib/backend";
import { safeNext } from "@/lib/search";

export type FormState = { error?: string; done?: boolean };
const get = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length < 255;
const password = (f: FormData) => String(f.get("password") ?? "");

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  const name = get(f, "name").slice(0, 80), email = get(f, "email"), next = safeNext(f.get("next"));
  if (!name) return { error: "Enter your name." };
  if (!isEmail(email)) return { error: "Enter a full email address, such as name@example.com." };
  if (password(f).length < 8) return { error: "Use at least 8 characters for your password." };
  const r = await backend().signUp(name, email, password(f), next);
  if (r.error) return r;
  redirect(`/signup/check?next=${encodeURIComponent(next)}`);
}
export async function logIn(_: FormState, f: FormData): Promise<FormState> {
  const email = get(f, "email");
  if (!isEmail(email) || !password(f)) return { error: "Enter your email and password." };
  const r = await backend().logIn(email, password(f));
  if (r.error) return r;
  redirect(safeNext(f.get("next")));
}
export async function logOut() {
  await backend().logOut();
  redirect("/");
}
export async function sendReset(_: FormState, f: FormData): Promise<FormState> {
  const email = get(f, "email");
  if (!isEmail(email)) return { error: "Enter a full email address, such as name@example.com." };
  const r = await backend().sendReset(email);
  return r.error ? r : { done: true };
}
export async function setPassword(_: FormState, f: FormData): Promise<FormState> {
  if (password(f).length < 8) return { error: "Use at least 8 characters for your password." };
  const r = await backend().setPassword(password(f));
  if (r.error) return r;
  redirect("/library");
}
export async function deleteAccount(_: FormState, f: FormData): Promise<FormState> {
  if (f.get("sure") !== "yes") return { error: "Tick the box to confirm, then press the button again." };
  const r = await backend().deleteAccount();
  if (r.error) return r;
  redirect("/");
}
