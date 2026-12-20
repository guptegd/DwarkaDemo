import type { Metadata } from "next";
import { Page } from "@/components/bar";

export const metadata: Metadata = { title: "Privacy" };

// Before launch: add a contact address, and have someone who knows Indian privacy law read this page.
export default function Privacy() {
  return (
    <Page title="Privacy">
      <p>We keep your name, your email address and your login. We use them to sign you in and to send sign-up and password emails.</p>
      <p>Your password is stored in scrambled form by our account provider, Supabase. We cannot see it.</p>
      <p>Cookies keep you signed in. Your script and text size choices stay in your own browser. We do not use advertising or tracking cookies.</p>
      <p>We do not keep a record in your account of what you search for or read. Our hosting and database providers may keep short technical logs that include page addresses.</p>
      <p>You can delete your account at any time from the Account page. That removes your name, email and login.</p>
    </Page>
  );
}
