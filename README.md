# workout — by Michel

A minimal, responsive strength-training journal. Default language: English, with a persistent Chinese toggle. The English headline is **Keep showing up.**; the Chinese headline is **坚持**.

## Features

- Record exercises, individual set weights (kg), repetitions and dates.
- 128 bilingual exercises across chest, shoulders, back, legs, glutes, arms and core.
- Search and filter the library; tap a card for an animated detail sheet.
- Persistent custom exercises with an optional Chinese name and muscle group.
- Weekly, monthly and yearly training calendars; select a date for its session details.
- Green: recorded training; red: past/current date with no training; light gray: future date. A training day needs at least one set with positive repetitions.
- Optional workout day labels (Chest day, Glutes day, Mixed day) with a persistent on/off switch. A primary group must account for more than half the sets with positive repetitions; unknown movements use a generic label.
- 16 glute-focused movements, including hip thrusts, glute bridges, kickbacks and abduction.
- Training-day / set / volume totals.
- JSON backup import/export compatible with v1.0.0.
- Desktop and mobile layouts; reduced-motion preference respected.
- Michel signature wordmark, monochrome surfaces and blue accents.

## Run locally

No build or dependencies required:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a modern Safari, Chrome, Edge or Firefox browser. The website is browser-based and does not require a macOS or Windows application.

## Data

Custom exercises are saved under `workout-custom-exercises` and included in JSON backups. Records are saved in the browser's localStorage under `lift-journal-v1`; language preference uses `lift-journal-lang`. Existing v1.0.0 exercise indices remain unchanged. Export backups regularly. Data does not sync automatically across devices or origins, and browser storage deletion removes local records. For bodyweight exercises, use 0 kg for additional load. Volume is external weight × repetitions, not a measure of all exercise effort.

Deploying this source on a new domain does not move existing browser data. Export from the old site and import into the new site.

## Versions

- Root HTML, CSS and JavaScript files: current v1.3.0 application.
- `workout-source-v1.3.0.zip`: complete structured source, including frozen snapshots under `versions/` for v1.0.0, v1.1.0 and v1.2.0.
- `workout-history.bundle`: complete portable Git history and tags v1.0.0–v1.3.0; clone with `git clone workout-history.bundle workout-history`.
- `CHANGELOG.md`: release notes.

Historical HTML/CSS/JS snapshots contain application code only; no personal training records are included.

## Live site

https://lianji-workout-journal.ggbond3107.chatgpt.site
