# Student Check-In (Advising Queue)

A lightweight check-in / queue app for advising day. Students check in and get a
number; advisors watch a live dashboard and cross students off as they're seen.
Supports two advisor tracks — **General Advisors** and **Education Advisors** —
each with its own numbering.

## Features

- **Student kiosk** (`/`): student enters their name, picks General or
  Education, and gets a printed-style ticket number.
- **Advisor dashboard** (`/dashboard.html`): live queue (auto-refreshes every
  few seconds) with waiting/seen counts per advisor type.
  - **✓ Mark seen** crosses the student out (strikethrough) so you can see who's
    been handled, even with a big backlog.
  - **↩ Undo** if you mark someone by mistake; **✕** removes a bad entry.
  - Filter by **All / General / Education**, or **hide seen** to focus on who's
    still waiting.
- **One shared number sequence** for the day across both advisor types, so you
  can use a single set of physical numbers (e.g. `#1` General, `#2` Education,
  `#3` General ...). Numbers reset daily.
- Data persists to a local JSON file (`data/checkins.json`) — survives restarts,
  no database to set up.

## Running it on a Windows laptop (easiest)

1. **Install Node.js once** — download the LTS version from <https://nodejs.org/>
   and run the installer (just click Next through it).
2. **Double-click `start.bat`.** The first time it installs what it needs (one
   time only), then it starts the app and opens both screens in your browser.
3. Leave that black window open while you're using the app. Close it (or press
   `Ctrl+C`) when you're done for the day.

That's it — no login, runs entirely on the laptop. The two screens open
automatically:

- Student check-in kiosk: <http://localhost:3000/>
- Advisor dashboard: <http://localhost:3000/dashboard.html>

## Running it from a terminal (Mac/Linux, or manual)

```bash
npm install
npm start
```

Set a different port with `PORT=8080 npm start`.

### Typical setup on advising day

- Put the **kiosk** on a tablet or laptop at the front desk for students.
- Put the **dashboard** on the advisors' screens (works on multiple screens at
  once — they all stay in sync).

## How it works

- `server.js` — Express server + JSON API.
- `store.js` — JSON-file data store (ticket numbering, daily reset, status).
- `public/` — the two web screens (no build step, plain HTML/CSS/JS).

### API

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `POST` | `/api/checkin` | Check a student in (`{ name, advisorType }`) |
| `GET`  | `/api/queue` | Today's queue + per-type stats |
| `POST` | `/api/entries/:id/seen` | Mark a student as seen |
| `POST` | `/api/entries/:id/waiting` | Undo "seen" |
| `DELETE` | `/api/entries/:id` | Remove an entry |
