# Delixir Job Finder (Job Command Center)

Standalone web app for discovering tech roles, analyzing resume gaps, tailoring ATS-safe resumes without inventing experience, tracking applications, managing cold outreach, and evaluating contract rates — built for **Ubaka Uche Kingsley** (Lagos, Nigeria · Global Remote & Contract).

## Features

- **Live Job Discovery & Scheduled "Cron" Scanner:** Fetches matching Flutter, React Native (Expo), Python/Flask, and Full-Stack roles from public APIs (Remotive, Arbeitnow, Jobicy, Hacker News *Who is Hiring*), with deduplication and freshness scoring (`< 24h`, `< 48h`, `< 7d`).
- **Smart Social Search & Quick-Import:** Targeted live search links for LinkedIn, X, Instagram, and Wellfound, plus a 1-click Quick-Import modal to paste any post or URL straight into analysis and tracking.
- **Nigeria / Global Eligibility & Contract Filter:** Automatically classifies `Worldwide`, `Africa / EMEA`, `WAT-Friendly`, `Lagos Local`, and `US/EU Only`, plus flags Contract / B2B / Freelance roles.
- **Gap Analysis & Truthfulness-Guarded Resume Tailoring:** Shows matched vs. missing skills, improvement tips, editable role-specific headline/summary, selection of real experience/projects only, ATS-safe PDF export (`window.print()`), and snapshot linking per application.
- **Live Pipeline Tracker & Analytics:** Kanban board + table + conversion analytics (by source & role type), Day-5 follow-up nudges, take-home deadlines, interview notes, and activity logs.
- **Cold Outreach CRM:** Track founders, CTOs, and startups with generated LinkedIn, X DM, and Cold Email drafts.
- **Reusable Answer Bank & Interview Prep:** Copy-ready application answers + stack-filtered technical prep Q&As.
- **Contract Rate Calculator:** Multi-currency converter (USD / GBP / EUR / NGN) with editable FX rates.
- **Local-First Persistence & JSON Backup:** Saves automatically in `localStorage` with one-click JSON export/restore.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Hosting

- **GitHub Pages:** Includes `.github/workflows/deploy-pages.yml`. Enable **Settings → Pages → Build and deployment → Source: GitHub Actions** once.
- **Firebase Hosting:** Already configured via `firebase.json` (`dist/` output with SPA rewrites). Deploy locally with:
  ```bash
  npm run build
  npx firebase-tools deploy --only hosting --project <YOUR_PROJECT_ID>
  ```
