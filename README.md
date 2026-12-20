# Dwarkadhum

A website of Hindu shlokas, stotras, rituals and poojas, in Devanagari and simple English letters.

## Try it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. Open a terminal in this folder and run:

```
npm install
npm run dev
```

Open http://localhost:3000. With no keys set, the site runs in **demo mode**: sign-up is simulated, no email is sent, and the draft texts are shown. Do not enter a real password.

## Put it online

Do this after the texts have been checked. Draft texts are hidden on the live site, so it looks empty until at least one is approved.

1. **Database and accounts.** Create a project at supabase.com. In its SQL editor, run all of `supabase/migrations/0001_init.sql` once.
2. **Keys.** Copy `.env.example` to `.env.local`. Fill in the project URL, the publishable key and the secret key from the project's API settings. The secret key gives full control of the database: keep it on your computer only.
3. **Texts.** Run `npm run import`. Run it again whenever you change a file in `content/`.
4. **Hosting.** Put this folder in a private GitHub repository and import it at vercel.com, or use any host that runs Next.js. Add these three values there, and not the secret key: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL` (your web address, starting with https).
5. **Sign-up links.** In Supabase's authentication settings, keep email confirmation on. Set the site URL to your web address, and add `https://your-address/auth/confirm**` to the allowed redirect addresses.
6. **Email.** Supabase's built-in email is only for testing. Connect an email sending service under its SMTP settings before you open the site to the public.

**A hosted demo with no database.** A live site with no Supabase values stops with an error on purpose, so unchecked drafts are never shown by accident. To host the demo anyway, add `DEMO_MODE` with the value `1` in the host's environment variables (on Vercel: Settings, Environment Variables) and redeploy. Sign-in is then made up and every text, drafts included, is shown under the demo banner.
7. **Test it.** Sign up with your own email, open the link, read a text, reset your password, then delete the account.

Before launch, add a contact address to `app/privacy/page.tsx` and have someone who knows Indian privacy law read it.

## Add or correct a text

Each text is one file in `content/texts`. The file name becomes its web address.

- Copy an existing file of the same type and change it. Labels must match the short names in `content/labels.json`.
- English letters are made from the Devanagari. To correct a line, add `"latin": "..."` beside its `"dev"`.
- Every verse of a shloka or stotra needs `"meaning": "..."`, a short plain-English meaning written for this site. Every shloka or stotra also needs `"recite": "..."`, saying when it is usually recited, how many times and any customs.
- If your Supabase project was set up before meanings were added, also run `supabase/migrations/0002_meanings.sql` once in its SQL editor, then `npm run import`.
- List two sources you compared, with what was compared in each. Compare with websites, but do not copy their translations or notes.
- Run `npm run check` to find mistakes.

To approve a text, its checker's name goes in the last line:

```
"review": { "status": "approved", "reviewer": "Full name" }
```

Only approved texts appear on the live site. Gods, festivals and other labels appear once they have one.

## Checks

`npm test` runs the search and spelling checks, and tries to break the access rules in a small local copy of the database.
