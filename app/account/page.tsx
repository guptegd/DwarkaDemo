import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { deleteAccount, logOut } from "../actions";
import { ActionForm } from "@/components/auth-form";
import { Page } from "@/components/bar";
import { backend } from "@/lib/backend";

export const metadata: Metadata = { title: "Account" };

export default async function Account() {
  const user = await backend().user();
  if (!user) redirect("/login?next=/account");
  return (
    <Page title="Account">
      <section className="card px-4">
        <dl>
          <div className="border-b border-line py-3"><dt className="text-sm text-soft">Name</dt><dd>{user.name}</dd></div>
          <div className="py-3"><dt className="text-sm text-soft">Email</dt><dd className="break-words">{user.email}</dd></div>
        </dl>
      </section>
      <p className="grid gap-2">
        <Link className="button button-yellow" href="/reset/new">Change password</Link>
        <Link className="link text-center text-sm" href="/privacy">Privacy</Link>
      </p>
      <form action={logOut}><button className="button button-white w-full border border-line md:hidden">Log out</button></form>
      <section className="card mt-4 grid gap-3 p-4">
        <h2 className="text-lg">Delete account</h2>
        <p>This removes your name, email and login for good. It cannot be undone.</p>
        <ActionForm action={deleteAccount} button="Delete account">
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="sure" value="yes" className="size-5 accent-saffron" />Yes, delete my account</label>
        </ActionForm>
      </section>
    </Page>
  );
}
