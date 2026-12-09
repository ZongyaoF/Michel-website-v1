# Changelog

## v2.0.0

- Add independent email accounts using Supabase Auth, verification emails and password recovery.
- Store private workout records, custom exercises and day-label preferences per authenticated account.
- Enforce row-level database access and explicit owner checks on save operations.
- Add revision conflict detection, cloud-save status, safe account switching and local-data backup import.
- Vendor the official Supabase client at 2.120.0 and add a restrictive browser content policy.
- Preserve v1 source archives; no personal training records are stored in GitHub.

## v1.3.0

- Soften calendar colors to pastel green, pastel red and light neutral gray, with dark date text.
- Add an optional, persistent workout-day label switch and automatic main-muscle classification by recorded sets.
- Keep mixed sessions labeled Mixed day; custom library categories participate in classification.
- Add a Glutes category with 16 exercises, including 12 new movements (128 total).
- Preserve existing exercise IDs and bilingual names; recategorize four existing glute-focused movements.

## v1.2.0

- Localize the English headline to “Keep showing up.”; retain “坚持” in Chinese.
- Add a persistent custom-exercise form with an optional Chinese name and muscle selection.
- Include custom exercises in backups; retain compatibility with older backups.
- Add week/month/year calendars, period navigation, today shortcut and daily session details.
- Use green for trained dates, red for past/current dates without training and dark gray for future dates.
- Handle Monday-based weeks, cross-year weeks, leap years and local calendar dates.

## v1.1.0

- Rename the site to **workout** and add Michel's signature wordmark.
- Set the headline to **坚持**, preserved in both languages.
- Replace the sidebar with translucent top navigation, simple typography, white/gray surfaces and blue accents.
- Expand the bilingual library from 22 to 116 exercises; add muscle filters, bilingual search and detail dialogs.
- Add page-entry, set-entry, dialog and button animations, with reduced-motion support.
- Preserve English defaults, Chinese preference memory, saved records and v1 backups.
- Archive v1.0.0 source.

## v1.0.0

- First published journal, featuring 22 common exercises and custom exercises.
- Per-date exercise logging, per-set kg and repetitions, history and volume totals.
- English/Chinese interface with language persistence.
- Local browser storage and JSON backup import/export.
