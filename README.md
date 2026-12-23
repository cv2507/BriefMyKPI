# BriefMyKPI

**Live Demo:** [briefmykpi.vercel.app](https://briefmykpi.vercel.app)

BriefMyKPI turns 3 to 5 weekly or monthly summary KPIs into tailored, audience-ready briefs for **Executive**, **Product**, and **Operations** readers. Built with a Swiss Editorial Print aesthetic, it surfaces 3 focused takeaways per audience with selective bolding, a **Blind-Spot Check** callout, instant **Copy Brief** (ready for Slack, Teams, or email), **Markdown** export, and a borderless 1-page **Print / PDF** executive memo.

## Privacy-First Highlights

- **Zero login, zero database, zero localStorage:** All workspace inputs live purely in browser memory and clear when you refresh or click **New Brief**.
- **Summary KPIs only:** Designed for aggregated headline metrics and optional context, never raw CSV uploads, customer records, or company names.
- **Automatic Privacy Check:** Scans KPI rows, optional reporting period, and optional context locally in the browser for emails, phone or ID numbers (7 to 15 digits), corporate entity names and suffixes, and confidential/NDA tags, with 1-click removal before submission.
- **Stateless Gemini API serverless proxy:** Requests go through `/api/brief` with server-side `GEMINI_API_KEY`. Summary metrics are sent only to generate your brief and are never stored in any BriefMyKPI database or browser storage.

## Features

- **16 Industry Presets & Custom Mode:** Quick pills for Trust & Safety Ops, Fintech Payments, and Operations & Queues, plus an A to Z grouped dropdown covering Arts & Culture, Fashion & Apparel, Music & Entertainment, Aviation, Healthcare & Clinics, Hospitality, Nonprofit & Education, Supply Chain & Logistics, E-Commerce & Retail, HR & Recruiting, Marketing & Growth, SaaS & Sales, and Custom / Other.
- **Cadence & Audience Switching:** Toggle Weekly or Monthly cadence and switch instantly between Executive, Product, and Operations tabs.
- **Optional Reporting Period:** Adapts placeholders by cadence and surfaces cleanly in Card 2, Copy Brief, Markdown, and the Print / PDF masthead.
- **Publication-Grade Exports:** Selective `**bold**` anchors render cleanly on screen and in PDF, remain intact in Markdown, and strip cleanly to plain text in **Copy Brief**.
- **Built-In Contact Modal:** Footer **Contact & Collaborate** opens an editorial modal with zero backend (`mailto:` composer and 1-click email copy) without clearing your workspace.

## Documentation

- [Product Requirements Document (PRD)](./docs/BriefMyKPI_PRD.pdf): Product scope, user stories, privacy requirements, success metrics, and live rollout plan.
- [Full App Specification](./docs/BriefMyKPI_App_Specification.pdf): Swiss Editorial Print design tokens, component architecture, Automatic Privacy Check rules, and Gemini structured-output config.

## Tech Stack

- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Routing:** React Router
- **Backend / API:** Vercel Serverless Functions (`api/brief.ts`)
- **AI SDK:** `@google/genai` (structured JSON schema output)
- **Analytics:** `@vercel/analytics`

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Set your environment variables (for live generation via Vercel dev or Vercel deployment):
   - `GEMINI_API_KEY`: Your Google Gemini API key (server-only, never exposed to the client bundle).
   - `GEMINI_MODEL` *(optional)*: Defaults to `gemini-4-hydrogen`.
3. Run the frontend locally:
   ```bash
   npm run dev
   ```
   *(In plain Vite dev without Vercel serverless routing, `/api/brief` returns 404 and the app gracefully falls back to built-in preview briefs.)*
4. Build for production:
   ```bash
   npm run build
   ```

## Author

Built by **Chanmoniratana Vornvann (Anna / Ratana)** • New York, NY  
MS in Management & Analytics at NYU • Former Trust & Safety Associate

- **LinkedIn:** [linkedin.com/in/chanmoniratana-vornvann-23b8411a0](https://www.linkedin.com/in/chanmoniratana-vornvann-23b8411a0)
- **GitHub:** [github.com/cv2507](https://github.com/cv2507)
