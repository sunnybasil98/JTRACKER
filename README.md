# JTRACKER

A simple job tracking web app to manage applications from:

- LinkedIn
- Seek
- Indeed

## What is implemented

- Three source tabs inside one app: LinkedIn, Seek, Indeed
- Per-source "Connect Account" toggle (UI simulation)
- Add jobs with:
  - Job name
  - Job type
  - Salary
  - Status (`Applied` or `Interviewing`)
- Source-specific jobs table
- Source-specific status counts
- Local persistence using browser `localStorage`

## Run locally

No build tooling is required.

1. Open `index.html` directly in your browser, or
2. Serve the folder with a static server:

```bash
python3 -m http.server 8080
```

Then browse to `http://localhost:8080`.

## Note about authentication

This version provides a UI-level "Connect Account" simulation.
For production sign-in, each platform needs an approved OAuth integration and backend token handling.