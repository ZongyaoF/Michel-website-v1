# workout — by Michel

A private, bilingual workout journal with independent email accounts.

**Website:** https://zongyaof.github.io/Michel-website-v1/

Registration uses email verification. Training records and custom exercises are stored privately under each account; other users cannot access them. Sign in on another device to load your records. English is the default, with a Chinese language toggle.

## Features

- 128 exercises, including a dedicated Glutes category and custom exercises.
- Per-date exercises, set weights in kg, repetitions, history and volume totals.
- Weekly, monthly and yearly calendars in soft green, red and gray.
- Optional Chest day / Glutes day / Mixed day labels.
- Email signup, login, confirmation and password recovery.
- Private cloud records, revision conflict protection and backup import/export.

## Data and privacy

The browser contains only a public Supabase publishable key. Database row-level security restricts records to the authenticated user. The SMTP credential is stored in Supabase and is not included in this repository.

Records from the original local-storage website do not transfer automatically. Export a JSON backup there, then sign in here and import it. Use Export backup before refreshing if a network or device conflict prevents saving.

## Source and versions

- Root HTML/CSS/JavaScript: v2.0.0 independent email account client.
- `workout-source-v2.0.0.zip`: complete source, database migration and test scripts.
- `workout-source-v1.3.0.zip`: earlier browser-local release, including frozen v1.0.0–v1.2.0 snapshots.
- `workout-history.bundle`: portable earlier Git commit history and tags v1.0.0–v1.3.0.
- `CHANGELOG.md`: release notes.

## Local development

Run `python3 -m http.server 8000` from a downloaded copy of the repository. The localhost URL only works on the computer running this server. Configure an allowed local auth redirect in your own Supabase project when testing email links. Database setup and verification instructions are inside the v2.0.0 source archive.

## Verification

Live database tests passed for two-account read/write isolation, anonymous denial and stale-revision protection. The frontend harness covers account switches, logout clearing, failed-script retry and save conflict handling. Email delivery and the deployed website are verified separately during launch.

Official Supabase JS 2.120.0 is vendored with its MIT license in `SUPABASE-LICENSE.txt`.
