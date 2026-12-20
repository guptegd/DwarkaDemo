import type { Metadata } from "next";
import { sendReset } from "../actions";
import { ActionForm, Field } from "@/components/auth-form";
import { AuthSheet } from "@/components/auth-sheet";

export const metadata: Metadata = { title: "Reset your password" };

export default function Reset() {
  return (
    <AuthSheet title="Reset your password">
      <ActionForm action={sendReset} button="Send reset link" done="If an account uses that email, a reset link is on its way. Open it in this browser.">
        <Field label="Email" name="email" type="email" auto="email" />
      </ActionForm>
    </AuthSheet>
  );
}
