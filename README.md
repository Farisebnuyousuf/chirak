# Chirak

**Scholarships for Kerala polytechnic diploma students.**

[![CI](https://github.com/Farisebnuyousuf/chirak/actions/workflows/ci.yml/badge.svg)](https://github.com/Farisebnuyousuf/chirak/actions/workflows/ci.yml)
[![Deploy](https://github.com/Farisebnuyousuf/chirak/actions/workflows/deploy.yml/badge.svg)](https://github.com/Farisebnuyousuf/chirak/actions/workflows/deploy.yml)
[![Release](https://img.shields.io/github/v/release/Farisebnuyousuf/chirak)](https://github.com/Farisebnuyousuf/chirak/releases)
[![License: MIT](https://img.shields.io/github/license/Farisebnuyousuf/chirak)](LICENSE)

**Live:** https://farisebnuyousuf.github.io/chirak/

![Chirak landing page](docs/screenshots/landing-desktop.png)

Chirak is a curated scholarship finder for polytechnic diploma students in
Kerala. It checks a short profile against ten hand-verified post-matric schemes
and gives one of three honest answers — **Eligible**, **Likely eligible** or
**Not eligible** — with the reason behind every decision, deadlines, document
checklists and official application links.

No account. No backend. No analytics. Profile and tracker stay in the browser.

**Studying the project?** [PROJECT_GUIDE.md](PROJECT_GUIDE.md) is a deep
walkthrough of the architecture, eligibility engine, security model, testing
and interview questions.

---

## The problem

Scholarship information for diploma students is scattered across national
portals, Kerala e-Grantz circulars and PDFs, and a large amount of
aggregator content. Students end up asking three questions that are hard to
answer together:

1. Which schemes can I actually apply for, given my category, income,
   institution and disability status?
2. Why am I eligible — or why not?
3. When does the window close, and where do I apply officially?

Chirak answers those three questions in one place, and deliberately **links
out** instead of acting as an application intermediary.

## What it does

- **Deterministic matching.** A boolean rule engine evaluates your profile.
  There is no AI guesswork and no “recommended for you” ranking.
- **Three statuses with reasons.** Blank answers produce *Likely*, never a
  false *Eligible* or *Not eligible*. Schemes whose current terms are
  unconfirmed are capped at *Likely*.
- **Deadlines in IST.** Closing-soon windows are surfaced first. Dates are
  shown only when verified; otherwise the UI says “Date to be announced”.
- **Scheme detail.** Grouped reasons (“what you meet”, “what we could not
  confirm”, “what does not match”), benefit, documents, source and
  last-verified date.
- **Saved / applied / awarded tracker.** Private notes, state changes, and
  closing-soon ordering.
- **Data control.** Download a JSON export, import it elsewhere, or delete
  everything after typing `DELETE`.
- **Responsive and accessible.** Mobile bottom tabs, desktop sidebar, keyboard
  focus management, skip link, WCAG 2.2 AA checks with axe.

### Screens

| Matches | Detail |
| --- | --- |
| ![Matches](docs/screenshots/matches-desktop.png) | ![Detail](docs/screenshots/detail-desktop.png) |

| Mobile landing | Mobile tracker |
| --- | --- |
| ![Mobile landing](docs/screenshots/landing-mobile.png) | ![Mobile tracker](docs/screenshots/tracker-mobile.png) |

## Try the demo profile

To see a rich mix of results, answer:

- Female, SC, family income ₹2,00,000, disability 45%
- Computer, first year, government polytechnic
- AICTE-approved: yes, Kerala domicile, studying in Kerala
- No other scholarship

Result: 4 eligible (AICTE Pragati, AICTE Saksham, DEPwD disability, SC
e-Grantz), 4 closing soon, 6 not eligible with explicit reasons.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + TypeScript, Vite |
| Styling | Tailwind CSS v4 with design tokens, self-hosted Fraunces + Manrope |
| Routing | React Router |
| Forms | React Hook Form + Zod |
| Unit / component | Vitest + Testing Library |
| End-to-end | Playwright + axe-core |
| Data | Ten JSON scheme files, validated by a Zod data gate in CI |
| Hosting | GitHub Pages (static, no server) |

## Architecture

```text
src/
├── domain/                 Pure, framework-free logic
│   ├── schemas/            Zod schemas for profile, scheme, tracker, import
│   ├── eligibility/        Rule tree evaluator + gates + partial cap
│   └── deadlines/          IST-aware deadline status
├── data/schemes/           Ten curated, cited scheme records
├── features/
│   ├── profile/            Three-step wizard with autosave
│   ├── schemes/            Matching, filters, cards, detail, reasons
│   ├── tracker/            Saved / applied / awarded state machine
│   └── privacy/            Export, validated import, delete
├── components/             Design system (Button, Card, Badge, Field, …)
├── lib/storage.ts          localStorage adapter, versioned keys
└── app/                    Layout, routes, focus + title management

scripts/validate-data.ts    CI data gate (schema, duplicates, dates)
scripts/postbuild.mjs       GitHub Pages 404 fallback for deep links
e2e/                        Flow, privacy, axe and screenshot specs
```

The domain layer has no React imports and is tested independently. The
deployed app is static; no request carries profile data anywhere.

## Eligibility model

Each scheme is stored as a rule tree:

```json
{
  "all": [
    { "op": "eq", "field": "gender", "value": "female", "label": "Girl student" },
    { "op": "lte", "field": "familyIncome", "value": 800000, "label": "Family income ≤ ₹8,00,000" },
    { "op": "eq", "field": "receivingOtherScholarship", "value": false, "label": "Not receiving another scholarship" }
  ]
}
```

Supported operators: `eq`, `in`, `lte`, `gte`, `lt`, `gt`, `between`
(inclusive), `truthy`, combined with `all`, `any` and `not`. `not` is used for
requirements such as “no other scholarship” where the underlying answer is
boolean.

**Status rules**

| Status | When |
| --- | --- |
| Eligible | Every rule passes and every required answer is known; scheme is fully verified |
| Likely eligible | Rules pass but an answer is missing, a gate is unknown, or the scheme is marked `partial` |
| Not eligible | At least one rule fails based on a supplied answer |

Institution gates (institution type, AICTE approval, Kerala scope) short-circuit
to *Not eligible* on explicit failure and to *Likely* when unknown. Dates are
compared as calendar dates in **Asia/Kolkata**. A scheme closing today remains
open; 1–30 days left is “closing soon”.

## Privacy and security

- No backend, accounts, cookies, analytics or third-party scripts.
- Profile: `localStorage["chirak.profile.v1"]`; tracker:
  `localStorage["chirak.tracker.v1"]`.
- Export is a versioned JSON bundle. Import is Zod-validated and limited to
  100 KB; invalid files leave existing data untouched.
- Delete requires typing `DELETE` and removes both keys.
- React escapes all user text; there is no `dangerouslySetInnerHTML`.
- Production build injects a restrictive CSP meta tag.
- External links use `rel="noopener noreferrer"`.
- No secrets exist in the repository.

See [SECURITY.md](SECURITY.md) for the threat model and reporting process.

## Data provenance

Ten schemes, checked against official government sources on **12 December
2026**. Eight are fully verified; two (YASASVI OBC and MoMA minorities) are
marked `partial` and can never display as *Eligible*. No rupee amounts or dates
are invented: where e-Grantz does not publish a machine-readable rate, the app
says “as per e-Grantz rates”.

Full table, source URLs and exclusions: [DATA_SOURCES.md](DATA_SOURCES.md).

## Testing

```bash
npm run validate:data    # schema, duplicate ids, future dates
npm run test:run         # 129 unit + component tests
npm run test:coverage    # 100% statements/branches/lines in src/domain
npm run e2e              # 14 Playwright tests, incl. axe on 6 routes
npm run build            # typecheck + production bundle
```

- **Unit/component:** 14 files, 129 tests, including every operator ×
  pass/fail/unknown, unknown propagation through `all`/`any`/`not`, gates,
  partial-verification cap, IST boundaries, import rejection, wizard autosave
  and tracker de-duplication.
- **Coverage:** 100% statements, branches, functions and lines across the six
  domain files (eligibility engine, deadline engine, schemas).
- **E2E:** fresh profile → wizard → matches → detail → save → reload → tracker;
  export, valid/invalid import, typed delete; 14 tests in total.
- **Accessibility:** axe reports zero serious/critical violations on `/`,
  `/profile`, `/schemes`, a scheme detail, `/tracker` and `/about` in Chromium.
  Automated checks are not a substitute for manual screen-reader testing.

CI runs data validation, typecheck, lint, unit tests, build and the Playwright
suite on every push to `main`. Pages deploys only after the build succeeds.

## Run locally

```bash
git clone https://github.com/Farisebnuyousuf/chirak.git
cd chirak
npm ci
npm run dev              # http://localhost:5173/
```

Production-style preview with the Pages base path:

```bash
VITE_BASE=/chirak/ npm run build
VITE_BASE=/chirak/ npm run preview -- --host 127.0.0.1 --port 4173
# http://127.0.0.1:4173/chirak/
```

E2E:

```bash
npx playwright install chromium
npm run e2e
```

## Limitations

- The dataset is ten hand-checked schemes, not every scholarship in India.
- Deadlines change and are sometimes extended without notice. The
  “last verified” date is shown on every detail page.
- Two schemes are partial: national terms are verified, but the current Kerala
  route is not.
- English-only UI in v1. No reminders, accounts or notifications.
- The app does not submit applications and does not verify your documents.
- Status is advisory; the official portal has the final say.

## Roadmap

- Malayalam interface and transliterated search.
- Optional deadline reminders (local notifications, still no account).
- More verified state and central schemes, including renewal flows.
- A public correction workflow with source links.
- Accounts only if they can be added without weakening the local-first model.

## License

MIT — see [LICENSE](LICENSE).

Built by [Faris Ebnuyousuf](https://github.com/Farisebnuyousuf). Chirak is an
independent project, not affiliated with AICTE, NSP, e-Grantz or any government
body.
