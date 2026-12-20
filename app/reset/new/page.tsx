import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { setPassword } from "../../actions";
import { ActionForm, Field } from "@/components/auth-form";
import { AuthSheet } from "@/components/auth-sheet";
import { backend } from "@/lib/backend";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function NewPassword() {
  if (!(await backend().user())) redirect("/reset");
  return (
    <AuthSheet title="Choose a new password">
      <ActionForm action={setPassword} button="Save password">
        <Field label="New password" name="password" type="password" auto="new-password" hint="At least 8 characters" />
      </ActionForm>
    </AuthSheet>
  );
}
