# Chirak — Complete Project Guide

**A study companion for understanding, explaining and defending this project.**

Last updated: **13 December 2026** · Version: **v0.1.0** · Live: <https://farisebnuyousuf.github.io/chirak/>

Everything in this guide can be verified in the repository. Where something is
unfinished or imperfect, it is stated plainly. That honesty is part of the
project's design — and useful in an interview.

---

## Contents

1. [The 60-second explanation](#1-the-60-second-explanation)
2. [The problem and the users](#2-the-problem-and-the-users)
3. [Scope: what it does and deliberately does not do](#3-scope-what-it-does-and-deliberately-does-not-do)
4. [Screens, routes and user flows](#4-screens-routes-and-user-flows)
5. [Architecture](#5-architecture)
6. [Data model](#6-data-model)
7. [The eligibility engine](#7-the-eligibility-engine)
8. [The deadline engine](#8-the-deadline-engine)
9. [The scholarship dataset](#9-the-scholarship-dataset)
10. [Frontend implementation](#10-frontend-implementation)
11. [Privacy and the data lifecycle](#11-privacy-and-the-data-lifecycle)
12. [Security deep dive](#12-security-deep-dive)
13. [Accessibility](#13-accessibility)
14. [Performance and bundle](#14-performance-and-bundle)
15. [Testing strategy](#15-testing-strategy)
16. [CI/CD and deployment](#16-cicd-and-deployment)
17. [Production bugs and what they taught](#17-production-bugs-and-what-they-taught)
18. [Engineering decisions and trade-offs](#18-engineering-decisions-and-trade-offs)
19. [Limitations](#19-limitations)
20. [Roadmap](#20-roadmap)
21. [File-by-file map](#21-file-by-file-map)
22. [Commands and local setup](#22-commands-and-local-setup)
23. [The five-minute demo script](#23-the-five-minute-demo-script)
24. [Interview questions and model answers](#24-interview-questions-and-model-answers)
25. [Numbers to remember](#25-numbers-to-remember)
26. [Safe claims vs claims to avoid](#26-safe-claims-vs-claims-to-avoid)
27. [Glossary](#27-glossary)
28. [Study checklist](#28-study-checklist)

---

## 1. The 60-second explanation

> Chirak is a scholarship finder for polytechnic diploma students in Kerala.
> A student answers a short, optional profile; a deterministic rule engine
> compares it with ten hand-verified post-matric schemes and returns one of
> three honest answers — **Eligible**, **Likely eligible** or **Not eligible** —
> with the reason behind every decision, deadline status, documents and an
> official application link. There is no backend, no account and no analytics:
> the profile and tracker live in the browser, and the app never submits an
> application. It exists because scholarship information for diploma students is
> scattered across NSP, e-Grantz circulars and PDFs, and most tools either
> ignore diplomas or guess.

**The one-line version:** *“A local-first scholarship eligibility explainer for
Kerala polytechnic diploma students — deterministic, cited and privacy-first.”*

**The numbers:** 10 schemes · 8 fully verified, 2 partial · 129 unit/component
tests · 14 Playwright tests · 100% coverage in the domain layer · 6 routes
checked with axe · 21 commits · shipped and deployed in under 24 hours.

---

## 2. The problem and the users

### The user

A student enrolled in a **polytechnic diploma** in Kerala — typically a
3-year technical diploma after Class 10, or a 2-year lateral-entry route after
Class 12/ITI. They may belong to SC, ST, OBC, OEC, SEBC, EWS or a minority
community, may have a disability, and usually have a family income ceiling that
decides most schemes.

### The three questions the app answers together

1. **Which schemes can I actually apply for**, given my category, income,
   institution and disability?
2. **Why** am I eligible — or why not?
3. **When** does the window close, **what documents** do I need, and **where**
   do I apply officially?

### Why existing options are not enough

| Problem | Consequence |
| --- | --- |
| Information is split across NSP, e-Grantz, ministry PDFs and college notices | Students miss schemes or apply late |
| Many directories focus on degree students | Diploma-specific variants are omitted or confused with degree schemes |
| Aggregators mix official facts with marketing | Unreliable amounts and dates |
| Most tools return a binary “eligible / not eligible” | A skipped answer becomes a false promise |
| Applications ask for Aadhaar, bank and documents | Students are wary of yet another portal |

### Design principles derived from that

1. **Honesty over optimism.** Unknown answers produce *Likely*, never *Eligible*.
2. **Show the reasoning.** Every status has human-readable reasons.
3. **Discovery only.** Link out to the official portal; never act as an
   intermediary.
4. **Local-first.** No account, no server, no tracking.
5. **Curated, cited data.** No scraping, no invented amounts or dates.

---

## 3. Scope: what it does and deliberately does not do

### In scope (v0.1.0)

- Ten curated post-matric schemes relevant to Kerala diploma students.
- Optional 13-field profile in a three-step wizard with autosave.
- Deterministic eligibility with three statuses and grouped reasons.
- Deadline status in IST, including “closing soon”.
- Search, status/group/deadline filters and three sort orders.
- Scheme detail: benefit, reasons, documents, source, last-verified date,
  official apply link.
- Saved / applied / awarded tracker with private notes.
- JSON export, validated import, typed-`DELETE` data deletion.
- Responsive desktop sidebar and mobile bottom tabs.
- WCAG 2.2 AA-oriented implementation with automated axe checks.
- Static deployment to GitHub Pages.

### Explicitly out of scope

| Not included | Reason |
| --- | --- |
| Application submission | Only the official portal can accept applications |
| Document upload or verification | Privacy risk; no backend |
| Aadhaar, bank details, payments | Never needed for discovery |
| Accounts or cloud sync | Weakens the local-first privacy model |
| Scraping or automatic deadline updates | Fragile, legally/ethically messy, and easy to get wrong |
| AI recommendations | Not explainable or testable; deterministic rules are the point |
| Email/SMS/notification reminders | Requires a backend or permissions; roadmap |
| Malayalam UI | Planned; English-only in v1 |
| Every scholarship in India | Ten deeply verified schemes beat 500 shallow ones |

---

## 4. Screens, routes and user flows

### Routes

| Path | Page | Purpose |
| --- | --- | --- |
| `/` | Landing | Pitch, how it works, demo profile |
| `/profile` | Profile wizard | Three steps, every field optional |
| `/schemes` | Matches | Counts, search, filters, sorting, scheme cards |
| `/schemes/:id` | Scheme detail | Status, grouped reasons, documents, dates, official links |
| `/tracker` | Tracker | Saved / applied / awarded, notes, privacy panel |
| `/about` | About | Methodology, sources, exclusions, privacy, limitations |
| `*` | Not found | Friendly recovery |

The router uses `basename: import.meta.env.BASE_URL.replace(/\/$/, '')`, so the
same build works at `/` locally and `/chirak/` on GitHub Pages.

### Primary flow

```text
Landing → Check my eligibility → About you → Your course → Location & review
        → Your matches → Scheme detail → Save → Tracker → Apply on official portal
```

### Important behaviours

- **Every field is optional.** “Skip for now” and “Skip this step” move forward
  without validation errors.
- **Blank is honest.** A blank answer is stored as absent, not as `false`,
  `none` or `0`.
- **Autosave.** Every valid form change is written to localStorage; a status
  line says “Saved in this browser”.
- **Empty profile.** All criteria are unknown, so schemes land in *Likely*; the
  matches page explains that nothing has been answered yet.
- **Deep links.** `/schemes/:id` can be opened or refreshed directly.
- **Route changes** update `document.title` and move focus to the page `h1`.

---

## 5. Architecture

### High-level diagram

```text
┌──────────────────────────── Browser ────────────────────────────┐
│                                                                  │
│  React UI (pages + features + design-system components)          │
│        │                                                         │
│        ├── React Router (6 routes, basename from BASE_URL)       │
│        │                                                         │
│        ├── Domain layer (pure TypeScript, no React)              │
│        │     ├── eligibility/engine.ts   rule evaluator + gates   │
│        │     ├── deadlines/deadlines.ts  IST calendar logic       │
│        │     └── schemas/                Zod validation           │
│        │                                                         │
│        ├── localStorage                                          │
│        │     ├── chirak.profile.v1                                │
│        │     └── chirak.tracker.v1                                │
│        │                                                         │
│        └── Static bundle                                          │
│              ├── 10 scheme JSON files                             │
│              └── self-hosted fonts + CSS                          │
│                                                                  │
└──────────────────────────────┬───────────────────────────────────┘
                               │ initial static assets only
                     GitHub Pages CDN (HTTPS)
```

### Layers and the dependency rule

| Layer | Location | Depends on | Contains |
| --- | --- | --- | --- |
| Domain | `src/domain/` | nothing (pure TS + Zod) | Rule types, engine, deadlines, schemas |
| Data | `src/data/schemes/` | domain types | Ten JSON records |
| Features | `src/features/` | domain, lib, components | Profile, matches, detail, tracker, privacy |
| Components | `src/components/` | React only | Buttons, cards, badges, fields, dialog |
| App shell | `src/app/` | features/pages | Router, layout, focus and title management |
| Library | `src/lib/` | domain | Storage, formatting, copy |
| Pages | `src/pages/` | features/components | Landing, About, NotFound |

**The key rule:** the domain layer has **no React imports**. It is plain
TypeScript, independently testable, and could be reused by a CLI, a mobile app
or a server-side checker. This is why 100% domain coverage is meaningful.

### Why this shape

- **Testability:** pure functions are easy to test exhaustively.
- **Explainability:** a rule tree can be rendered as reasons, audited and
  diffed; a hardcoded `if` statement cannot be shown to a student.
- **Portability:** the dataset and engine are not tied to React.
- **Safety:** no domain code can access the DOM, network or storage.

### Runtime data flow

1. The static bundle loads (HTML, JS, CSS, fonts, dataset compiled into JS).
2. The profile is read from `localStorage` (or starts empty).
3. `evaluateAll(profile, schemes, now)` evaluates every scheme and deadline.
4. Results are filtered and sorted in memory.
5. Rendering uses React; user text is escaped by React.
6. Tracker changes are written back to `localStorage`.
7. **No profile data is ever sent over the network.**

---

## 6. Data model

### Profile (`src/domain/schemas/profile.ts`)

All fields are optional. The schema is the source of truth for valid values.

| Field | Type / allowed values | Notes |
| --- | --- | --- |
| `category` | `general`, `obc`, `oec`, `sebc`, `sc`, `st`, `ews` | Community category |
| `isMinority` | boolean | Notified minority community |
| `gender` | `female`, `male`, `other`, `undisclosed` |  |
| `familyIncome` | number, 0–10,00,00,000 | Annual household income in ₹ |
| `disabilityPercent` | number, 0–100 | Benchmark disability percentage |
| `specialCircumstance` | `none`, `orphan`, `covid_bereaved`, `martyr_ward`, `critical_illness_family`, `other`, `unknown` | Swanath-related |
| `receivingOtherScholarship` | boolean | Critical for AICTE/DEPwD |
| `branch` | `civil`, `mechanical`, `electrical`, `electronics`, `computer`, `automobile`, `chemical`, `other` | Display/context |
| `year` | `1`, `2`, `3` | Display/context |
| `institutionType` | `govt`, `aided`, `private` | Gate |
| `institutionState` | `kerala`, `outside` | OEC inside/outside gate |
| `aicteApproved` | boolean | Gate for AICTE schemes |
| `domicile` | `kerala`, `other` | Gate for Kerala schemes |

The wizard stores tri-state answers (`yes`, `no`, `unsure`) and converts
`unsure` to **absent**, not `false`.

### Scheme (`src/domain/schemas/scheme.ts`)

| Field | Meaning |
| --- | --- |
| `id` | Stable slug used in URLs and tracker entries |
| `name`, `provider` | Display + issuer |
| `group` | `central` or `state` (schema also allows `private`) |
| `summary`, `benefit` | Plain-language description and value |
| `institutionTypes` | Accepted institution types (non-empty) |
| `requiresAicte` | Optional AICTE approval gate |
| `stateScope` | `india` or `kerala` |
| `verification` | `verified` or `partial` |
| `criteria` | Recursive rule tree |
| `documents` | Non-empty checklist |
| `applyUrl`, `infoUrl`, `sourceUrl` | Validated URLs |
| `academicYear` | e.g. `2026-27` |
| `window` | Dated / expected / rolling / unknown |
| `lastVerified` | ISO datetime with offset |
| `notes` | Editorial caveats |

### Deadline window

```ts
type SchemeWindow =
  | { kind: 'dated'; opensOn?: string; closesOn: string }
  | { kind: 'expected'; expectedMonths: string }
  | { kind: 'rolling' }
  | { kind: 'unknown' }
```

The schema refines that a `dated` window **must** have `closesOn`, and an
`expected` window **must** have `expectedMonths`.

### Tracker entry (`src/domain/schemas/tracker.ts`)

| Field | Type | Constraint |
| --- | --- | --- |
| `schemeId` | string | non-empty |
| `state` | `saved`, `applied`, `awarded` |  |
| `note` | string | max 500 characters |
| `updatedAt` | ISO datetime with offset | required |

The whole tracker is an array capped at **100 entries**.

### Import bundle (`src/domain/schemas/import.ts`)

```json
{
  "schemaVersion": 1,
  "exportedAt": "2026-12-12T10:00:00+05:30",
  "profile": { "category": "sc", "familyIncome": 200000 },
  "tracker": [
    {
      "schemeId": "aicte-pragati-diploma",
      "state": "saved",
      "note": "Income certificate ready",
      "updatedAt": "2026-12-12T10:00:00+05:30"
    }
  ]
}
```

`profile` may be `null`. The maximum accepted import is **100 KB**.

### Local storage

| Key | Value | Written by |
| --- | --- | --- |
| `chirak.profile.v1` | JSON profile | Wizard autosave, import, delete |
| `chirak.tracker.v1` | JSON array of tracker entries | Scheme detail, tracker, import, delete |

The `.v1` suffix is a deliberate versioning hook for future migrations.

---

## 7. The eligibility engine

Source: `src/domain/eligibility/engine.ts` · Types: `types.ts`

### The three statuses

| Status | Meaning | When it is produced |
| --- | --- | --- |
| `eligible` | Every rule passes and every required answer is known | Rule tree passes, gates pass, scheme is `verified` |
| `likely` | Rules pass but something is unconfirmed | An answer is missing, a gate is unknown, or the scheme is `partial` |
| `not_eligible` | At least one rule fails on a supplied answer | A gate fails, or the rule tree fails |

### The rule tree

Each scheme stores a JSON tree rather than code:

```json
{
  "all": [
    { "op": "eq", "field": "gender", "value": "female", "label": "Girl student" },
    { "op": "lte", "field": "familyIncome", "value": 800000, "label": "Family income ≤ ₹8,00,000 per year" },
    { "op": "eq", "field": "receivingOtherScholarship", "value": false, "label": "Not receiving any other scholarship" }
  ]
}
```

### Operators

| Operator | Meaning | Unknown handling |
| --- | --- | --- |
| `eq` | Strict equality (`===`) | missing value → `unknown` |
| `in` | Value is in a non-empty list | missing → `unknown` |
| `lte`, `gte`, `lt`, `gt` | Numeric comparison (only `familyIncome`, `disabilityPercent`) | missing → `unknown` |
| `between` | Inclusive range (`min ≤ value ≤ max`) | missing → `unknown` |
| `truthy` | Value is exactly `true` | missing → `unknown` |
| `all` | Every child must pass | any fail → `fail`; else any unknown → `unknown`; else `pass` |
| `any` | At least one child must pass | any pass → `pass`; else any unknown → `unknown`; else `fail` |
| `not` | Inverts pass/fail | unknown stays unknown |

This is **three-valued logic** (pass / fail / unknown), not a boolean shortcut.
The semantics are tested exhaustively, including unknown propagation through
nested `all`, `any` and `not`.

### Gates (non-rule requirements)

Some requirements are checked before the rule tree:

| Gate | Applies to | Explicit failure | Unknown |
| --- | --- | --- | --- |
| Institution type | Every scheme with `institutionTypes` | Not eligible | Likely |
| AICTE approval | Schemes with `requiresAicte: true` (3 schemes) | Not eligible | Likely |
| Kerala domicile | Schemes with `stateScope: 'kerala'` (4 schemes) | Not eligible | Likely |

A **failed gate short-circuits** the evaluation: criteria are not evaluated and
the user sees the blocking gate reason(s). This is deliberate — showing ten
irrelevant rule failures when one eligibility gate already excludes the student
would be noisy.

### Status decision order

```text
1. Any gate fails?                        → not_eligible (gate reasons only)
2. Rule tree fails?                       → not_eligible
3. Rule tree unknown OR any gate unknown? → likely
4. Otherwise                              → eligible
5. If scheme.verification === 'partial'
   and status === 'eligible'              → likely + "terms not fully verified" reason
```

The partial cap is a core honesty guarantee: a scheme whose current terms are
not fully confirmed **can never display as Eligible**.

### Reasons, not just a badge

Every leaf emits a `Reason { label, status, detail }`:

- Pass: “Girl student — you entered yes” (or the formatted value).
- Fail: “Family income ≤ ₹8,00,000 per year — you entered ₹12,00,000”.
- Unknown: “Not receiving any other scholarship — not provided”.

Values are formatted for humans: categories become “SC”, “OEC”, etc.; numbers
use Indian digit grouping (`₹8,00,000`); disability becomes `45%`; booleans
become “yes/no”. The detail page groups reasons into:

- **What does not match** (fail)
- **What we could not confirm** (unknown)
- **What you meet** (pass)

### Worked example — AICTE Pragati

Demo profile: female, SC, income ₹2,00,000, disability 45%, government
polytechnic, AICTE-approved, Kerala, no other scholarship.

| Check | Result |
| --- | --- |
| Gender is female | pass |
| Income ≤ ₹8,00,000 | pass |
| Not receiving another scholarship | pass |
| AICTE-approved institution gate | pass |
| Scheme verification | verified |
| **Status** | **Eligible** |

With the same profile but `aicteApproved` skipped, the status becomes
**Likely** — the missing gate cannot be assumed.

With `receivingOtherScholarship: true`, the status becomes **Not eligible**.

### Empty-profile behaviour

With all fields blank:

- No gate can explicitly fail (institution type is not supplied; all schemes
  accept all institution types; AICTE/Kerala gates become unknown).
- Every rule leaf is unknown.
- Therefore **all schemes are Likely**, and the results page says
  “You have not answered anything yet.”

This is intentional: the app never guesses a “no”.

---

## 8. The deadline engine

Source: `src/domain/deadlines/deadlines.ts`

### Window types

| Kind | UI label | Example |
| --- | --- | --- |
| `dated` | “Closes 31 Dec 2026”, “Opens 1 Jun 2026”, “Window closed” | AICTE, DEPwD, OEC |
| `expected` | “Expected January 2027” / “Expected dates to be confirmed” | Schemes with a known season but no date |
| `rolling` | “Applications open year-round” | Rare |
| `unknown` | “Date to be announced” | e-Grantz, MoMA, YASASVI |

### IST calendar logic

- Dates are compared as **calendar dates in Asia/Kolkata**, not as UTC instants.
- `toISTDate()` extracts year/month/day in IST using
  `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', ... })` and builds a
  date-only value.
- The closing day is **inclusive**: a scheme closing on 31 Dec remains open on
  31 Dec; it closes only when `today > closesOn`.
- `daysLeft = ceil((closeDate - today) / 1 day)`, clamped at 0.
- **Closing soon** = 1–30 days left. A scheme closing today is still “open”,
  not “closing soon” (the spec treats the final day as open).

### Sorting

| Sort | Priority |
| --- | --- |
| Best match | Eligible → Likely → Not eligible, then deadline rank |
| Closing soon | closing_soon → open → expected → rolling → unknown → closed, then days left |
| A–Z | Locale-aware name comparison |

### Seeded dates (verified 12 Dec 2026)

| Scheme | Window |
| --- | --- |
| AICTE Pragati / Saksham / Swanath | 1 Jun – 31 Dec 2026 |
| DEPwD disability | 25 Jul – 31 Dec 2026 |
| OEC within Kerala | closes 15 Jan 2027 |
| OEC outside Kerala | closes 15 Feb 2027 |
| SC/ST e-Grantz, MoMA, YASASVI | Date to be announced |

On 13 Dec 2026, the four 31 December schemes are **closing soon** (18 days
left), which is why the demo profile shows “4 Closing soon”.

---

## 9. The scholarship dataset

Location: `src/data/schemes/*.json` · Sources: `DATA_SOURCES.md`

### The ten schemes

| # | Scheme | Group | Key conditions | Benefit | Window | Verification |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | AICTE Pragati — Technical Diploma (Girls) | Central | Female; income ≤ ₹8L; no other scholarship; AICTE-approved | ₹50,000/year, up to 3 years | 1 Jun – 31 Dec 2026 | Verified |
| 2 | AICTE Saksham — Technical Diploma (Specially-Abled) | Central | Disability ≥ 40%; income ≤ ₹8L; no other scholarship; AICTE-approved | ₹50,000/year, up to 3 years | 1 Jun – 31 Dec 2026 | Verified |
| 3 | AICTE Swanath — Technical Diploma | Central | Orphan / COVID-bereaved / martyr’s ward / critical illness; income ≤ ₹8L; no other scholarship; AICTE-approved | ₹50,000/year, up to 3 years | 1 Jun – 31 Dec 2026 | Verified |
| 4 | DEPwD Post-Matric Disability | Central | Benchmark disability ≥ 40%; income ≤ ₹2.5L; no other scholarship | Fee up to ₹1.4L + maintenance/allowances | 25 Jul – 31 Dec 2026 | Verified |
| 5 | SC Post-Matric (e-Grantz) | Kerala | SC category | e-Grantz fee + maintenance rates | Unknown | Verified |
| 6 | ST Post-Matric (e-Grantz) | Kerala | ST category | e-Grantz fee + maintenance rates | Unknown | Verified |
| 7 | OEC Post-Matric — within Kerala | Kerala | OEC/OBC(H)/SEBC; income ≤ ₹6L; institution in Kerala | e-Grantz rates | Closes 15 Jan 2027 | Verified |
| 8 | OEC Post-Matric — outside Kerala | Kerala | OEC/OBC(H); income ≤ ₹6L; institution outside Kerala | e-Grantz rates | Closes 15 Feb 2027 | Verified |
| 9 | PM YASASVI OBC/EBC/DNT | Central | OBC/EBC/DNT; income ≤ ₹2.5L | ₹5,000/year academic allowance (Group 4) + fee components | Unknown | **Partial** |
| 10 | MoMA Post-Matric Minorities | Central | Notified minority; income ceiling unconfirmed | MoMA norms | Unknown | **Partial** |

**Totals:** 6 central, 4 Kerala · 8 verified, 2 partial · 6 dated windows,
4 unknown · 3 AICTE-gated · 4 Kerala-scoped.

### Verification policy

- **Verified** means eligibility terms, benefit and application route were
  checked against an official government source (NSP, e-Grantz, ministry).
- **Partial** means at least one material fact could not be confirmed. Partial
  schemes are capped at **Likely** and display “Details unconfirmed”.
- Aggregators (Buddy4Study etc.) are **discovery hints only**, never evidence.
- No rupee amount or deadline is invented. Where e-Grantz does not publish a
  machine-readable rate, the benefit says “as per e-Grantz rates”.
- Every record carries `lastVerified: 2026-12-12T00:00:00+05:30`.

### Exclusions (and why)

| Excluded | Reason |
| --- | --- |
| Central Sector Scheme of Scholarship (CSSS) | Degree-level only |
| AICTE degree variants | Separate schemes from the diploma variants |
| Renewal-only schemes | Not usable by a first-time applicant |
| Sitaram Jindal Foundation | Terms/amounts not verified from an official source |
| Aggregator listings | Not official |
| College/management fee waivers | Not portable or consistently published |

### Data validation gate

`scripts/validate-data.ts` runs in CI and checks:

- valid JSON;
- `schemeSchema` validation (URLs, non-empty documents/rules, date formats,
  recursive rule structure, numeric-only comparison fields);
- duplicate IDs;
- `lastVerified` is not in the future.

What it does **not** check: URL reachability, `opensOn < closesOn`, or whether
the official portal still contains the claimed terms. Those remain manual.

---

## 10. Frontend implementation

### Stack

| Concern | Choice | Version |
| --- | --- | --- |
| UI | React + TypeScript | 19.3 / 7.0 |
| Build | Vite (Rolldown) | 8.4 |
| Styling | Tailwind CSS v4 + design tokens | 4.3 |
| Routing | React Router | 7.18 |
| Forms | React Hook Form + Zod resolver | 7.93 / 4.6 |
| Icons | lucide-react | 1.91 |
| Unit/component tests | Vitest + Testing Library | 5.1 / 16.3 |
| E2E | Playwright + axe-core | 1.66 / 4.14 |
| Fonts | Fraunces Variable + Manrope Variable (self-hosted) | fontsource 5.3 |

### Responsive shell

- **Desktop (≥1024px):** fixed 256px sidebar with brand, primary nav and privacy
  note; content column max 1120px.
- **Mobile:** sticky header with brand + About; fixed bottom tab bar with three
  primary destinations (Matches, Tracker, Profile); main content has `pb-28`
  so nothing hides behind the bar; safe-area inset supported.
- Skip link is the first focusable element.

### Design system

- Warm cream canvas `#faf7f0`, deep green primary `#0f5132`, gold accent
  `#e8a317`, ink `#1b2b26`.
- Status colors: eligible green, likely amber, not-eligible grey, closed brown.
- Fraunces serif headings, Manrope sans body.
- Reusable `Button`, `LinkButton`, `Card`, `Badge`, `Field`, `EmptyState`,
  `ConfirmDialog`, `StatusBadge`, `DeadlineBadge`.
- Status is always **icon + text**, never color alone.
- Focus styles use `focus-visible` outlines; programmatic heading focus removes
  the outline to avoid a misleading ring.
- `prefers-reduced-motion` disables animation and smooth scrolling.

### Form handling

- `useProfileForm` wraps React Hook Form with a Zod resolver.
- `profileFormSchema` validates string inputs (income, disability) before
  converting to the domain profile.
- Autosave subscribes to `form.watch`; it validates, converts, validates again
  with `profileSchema`, then writes localStorage.
- Only income and disability are validated before “Next”; every step can be
  skipped.
- Saving is announced with `aria-live="polite"`.

### Matches page

- `evaluateAll` computes status + deadline for all schemes.
- Counters show totals for eligible, likely, not eligible and closing soon.
- Filters: text search (name/provider/summary/benefit), status, group, deadline;
  sort: best match, closing soon, A–Z.
- Scheme cards show status, deadline, verification, benefit, a top reason and
  (for not-eligible) an expandable list of all reasons.
- Saving is optimistic and persisted immediately.

### Detail page

- Loads the scheme by `id`; unknown IDs show a friendly empty state.
- Re-evaluates against the stored profile on each visit.
- Groups reasons; shows documents, benefit, dates, source and last-verified date.
- “Apply on the official portal” opens a new tab with
  `rel="noopener noreferrer"`.
- Save button toggles tracker state and survives reload.

### Tracker

- Groups entries as Saved / Applied / Awarded.
- Status select updates the entry; notes are trimmed and saved.
- Unknown scheme IDs are ignored gracefully.
- Empty state points back to matches.
- Privacy panel is embedded at the bottom.

### About page

Explains the eligibility model, sources, exclusions, privacy model, limitations
and roadmap — the same claims as the README, in-product.

---

## 11. Privacy and the data lifecycle

### What is stored

| Data | Where | Why |
| --- | --- | --- |
| Profile answers | `localStorage["chirak.profile.v1"]` | Eligibility calculation |
| Tracker entries + notes | `localStorage["chirak.tracker.v1"]` | Saved/applied/awarded state |
| Nothing else | — | No cookies, analytics, accounts or server |

### Lifecycle

```text
Enter answers → validate with Zod → save to localStorage
        ↓
Evaluate in memory → render → no network request
        ↓
Export JSON (user-initiated) ─────────────► user's file
Import JSON (user-initiated) → validate → replace local data
Delete (typed DELETE) → remove both keys
```

### Export

- Builds a versioned bundle with `schemaVersion: 1`, `exportedAt`, profile and
  tracker.
- Downloaded as `chirak-data.json` via a Blob URL.
- The Blob URL is revoked immediately after download.

### Import

- File input accepts JSON; client checks size **before** reading.
- Maximum **100 KB**; also enforced again on the text length.
- `JSON.parse` is wrapped; errors are generic and never echo file contents.
- Zod validates the entire bundle, including profile fields, tracker states,
  note length, timestamps and array length.
- Invalid input leaves existing data untouched.
- A valid import replaces the profile and tracker. A `null` profile clears all
  existing data before writing the imported tracker.
- UI reports “Imported N tracker entries and your profile.”

### Delete

- Opens a native `<dialog>` via `showModal()` (browser focus trap + inert
  background).
- Requires typing `DELETE` exactly; the confirm button stays disabled otherwise.
- Escape or backdrop click closes without deleting.
- Removes both storage keys and updates the UI.

### DPDP framing

- Processing happens on the user’s device at their direction.
- There is no data fiduciary receiving personal data and no app-level transfer.
- Export and delete give the user control over retention.
- The app asks for no Aadhaar, bank, document scan, password or payment data,
  and warns against putting such data in notes.
- GitHub Pages serves static assets; it does not receive profile data.

---

## 12. Security deep dive

This is the section to understand thoroughly — it is where interviewers probe.

### Threat model

| Threat | Control | Residual risk |
| --- | --- | --- |
| Shared/campus device | Data is local; delete + export; private-window advice | Anyone with the unlocked browser can read localStorage |
| XSS through user text | React escapes text; no `dangerouslySetInnerHTML`; notes rendered as text | A compromised dependency could still execute |
| Malicious import | 100 KB cap; JSON parse guard; full Zod schema; atomic failure | A valid-looking but semantically wrong bundle can replace local data (user-initiated) |
| XSS/data injection through dataset | Bundled at build time; CI schema validation; no remote config | CI validation is not runtime validation; repo compromise is out of scope |
| Clickjacking / framing | CSP `default-src 'self'` | `frame-ancestors` is **not set** and is ignored in a meta CSP; GitHub Pages cannot send custom headers |
| Tabnabbing | All external links use `target="_blank"` + `rel="noopener noreferrer"` | None known |
| Dependency compromise | Lockfile committed; `npm ci`; small dependency surface; no runtime third-party scripts | No `npm audit`/Dependabot gate; Actions pinned by major tag, not SHA |
| Secret leakage | No secrets, keys or credentials exist | — |
| Transport interception | HTTPS via GitHub Pages | Hosting platform's TLS configuration |
| Data exfiltration by app | No `fetch`, XHR, analytics, cookies or third-party fonts | Browser extensions can read page data |

### The production CSP

Injected only for production builds by a Vite plugin
(`vite.config.ts`):

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data:;
font-src 'self';
connect-src 'self';
base-uri 'self';
form-action 'self';
object-src 'none'
```

What each part buys:

- `script-src 'self'` — no inline scripts, no CDN scripts, no `eval`.
- `object-src 'none'` — no Flash/plugin-style embeds.
- `base-uri 'self'` — prevents `<base>` hijacking of relative URLs.
- `form-action 'self'` — forms cannot post to an attacker origin.
- `font-src 'self'` — self-hosted fonts only; this is why font files are not
  inlined as data URIs.
- `img-src 'self' data:` — local images and inline data images only.
- `connect-src 'self'` — even if code tried, cross-origin requests are blocked.

**Honest caveats:**

1. This is a **meta tag**, not an HTTP header. Some directives
   (`frame-ancestors`, `report-uri`) do not work in meta CSP.
2. `style-src 'unsafe-inline'` weakens style-injection protection. No
   user-controlled styles exist today, but it could be tightened.
3. GitHub Pages cannot set custom response headers, so HSTS, X-Frame-Options,
   `frame-ancestors` and a header-based CSP are not available without moving to
   a host that supports headers (Cloudflare Pages, Netlify, Vercel) or putting a
   proxy in front.

### XSS reasoning

- React escapes interpolated strings by default.
- There is **zero** use of `dangerouslySetInnerHTML`.
- Notes are plain textareas rendered as text.
- Scheme names, benefits, documents and reasons come from validated local JSON,
  not from user input or a remote API.
- URLs are validated by Zod (`z.string().url()`), and the apply link is a fixed
  dataset field, not a user-supplied redirect.
- The only user-controlled strings are profile enums/numbers and tracker notes;
  neither is used to construct HTML, URLs or code.

### Import attack surface

An import file is untrusted input. Controls:

1. Size checked before read (`file.size`) and after (`json.length`).
2. `JSON.parse` in `try/catch`.
3. Zod validation of the whole bundle, including nested tracker entries.
4. Version literal (`schemaVersion: 1`) rejects future/unknown formats.
5. Tracker array capped at 100, note capped at 500 characters.
6. Datetimes must include an offset.
7. Invalid input does not write anything; the existing data remains.
8. Error messages are generic and do not reflect file contents.

### localStorage as a trust boundary

`loadProfile` and `loadTracker` parse JSON but **cast** the result rather than
running Zod. Consequences:

- A user who manually edits localStorage can create malformed state.
- React escapes all text, so this is a robustness issue, not an XSS hole.
- Imported data *is* validated; only hand-edited local state bypasses it.

A sensible next step is to validate reads with `profileSchema`/`trackerSchema`
and fall back to empty state on failure. This is listed in the roadmap.

### Supply chain

- Lockfile committed; CI uses `npm ci`.
- No runtime third-party scripts, analytics, tag managers or CDN fonts.
- Fonts and icons are bundled.
- `oxlint` catches common issues.
- **Gaps:** no `npm audit` step, no Dependabot/Renovate config, GitHub Actions
  referenced by major version tags rather than commit SHAs.

### What I would add for a real security review

- Runtime validation of localStorage reads.
- Header-based CSP + `frame-ancestors 'none'` on a host that supports headers.
- Dependabot + `npm audit --omit=dev` in CI.
- Pin Actions by SHA; add `permissions: contents: read` to CI.
- A privacy notice version and a documented retention statement.
- Security.txt and a private disclosure route (SECURITY.md already points to
  GitHub private advisories).

---

## 13. Accessibility

**Target:** WCAG 2.2 AA. **Status:** implemented with automated checks, not a
formal audit or screen-reader certification.

### Measures implemented

| Area | Implementation |
| --- | --- |
| Landmarks | `aside`, `header`, `main`, two labelled `nav` elements |
| Skip link | First focusable element, jumps to `#main-content` |
| Headings | One `h1` per page; logical `h2`/`h3` hierarchy |
| Route changes | `document.title` updated; focus moved to the new `h1` |
| Focus visibility | `focus-visible` outlines on interactive elements |
| Forms | Explicit labels, hints, error text with `role="alert"`, fieldsets for radio groups |
| Status messages | `aria-live="polite"` for autosave; `role="status"`/`role="alert"` for import/delete |
| Status meaning | Icon **and** text, never color alone |
| Dialog | Native `<dialog>` with `showModal()`, Escape/backdrop close |
| Targets | Primary controls at least 44px (`min-h-11`) |
| Motion | `prefers-reduced-motion` disables transitions and smooth scroll |
| Zoom/reflow | Fluid layout, no fixed-height text containers; content max-width |
| Language | `<html lang="en">` |
| External links | Clear names; `target="_blank"` with `rel` |
| Contrast | Dark ink on cream/white; status colors chosen for contrast |

### Automated evidence

- axe-core via Playwright on **6 routes**: `/`, `/profile`, `/schemes`,
  a scheme detail, `/tracker`, `/about`.
- The test fails on **serious or critical** violations only; zero such
  violations currently.
- Keyboard flows are exercised indirectly by Playwright’s role/label selectors.

### Honest gaps

- No manual NVDA/JAWS/VoiceOver testing.
- Chromium only; no Firefox/WebKit run.
- axe catches a subset of WCAG; “zero serious/critical” is not “WCAG
  certified”.
- No formal audit by a disability organisation.
- Focus order and screen-reader announcements should be manually tested before
  claiming full AA conformance.

---

## 14. Performance and bundle

### Production build (measured)

| Asset | Size |
| --- | --- |
| JavaScript (single chunk) | ~521 KB minified · **~161 KB gzip** |
| CSS | ~29 KB · **~6.6 KB gzip** |
| Latin Fraunces font | ~36 KB |
| Latin Manrope font | ~24 KB |
| Total `dist/` | ~752 KB (includes unused unicode subsets) |

### Why it is fast enough

- No API calls, no database, no authentication, no server round-trips.
- Eligibility is O(schemes × rules) — 10 schemes, a handful of rules each.
- Static assets served from GitHub Pages’ CDN.
- Fonts use `unicode-range` subsets, so a browser downloads only the subsets it
  needs; English UI effectively downloads the Latin files.
- The dataset is compiled into the bundle; there is no runtime fetch.

### Known performance gaps

- **No route-level code splitting.** The whole app is one JS chunk; Vite emits
  a chunk-size warning. For 10 schemes this is acceptable, but lazy-loading
  `/about`, detail and tracker routes would reduce initial JS.
- Fontsource imports every subset (Cyrillic, Greek, Vietnamese) into `dist/`,
  even though English uses Latin. Importing latin-only CSS would cut deploy
  size.
- No service worker/offline cache; “local-first” here means data locality, not
  offline availability.
- No Lighthouse/WebPageTest score is claimed.

---

## 15. Testing strategy

### Test pyramid

| Layer | Tool | Count | What it protects |
| --- | --- | --- | --- |
| Data gate | `tsx scripts/validate-data.ts` | 10 schemes | Invalid JSON, schema violations, duplicate IDs, future verification dates |
| Domain unit | Vitest | part of 129 | Rule operators, unknown propagation, gates, partial cap, IST deadlines, schemas, import validation |
| Component | Testing Library | part of 129 | Wizard autosave, detail reasons, cards, privacy panel, tracker logic, storage |
| End-to-end | Playwright | 14 | Real browser flows, persistence, import/export/delete, axe, screenshots |
| Type/lint | `tsc -b`, `oxlint` | — | Type and lint regressions |

### The 129 unit/component tests (14 files)

- `engine.test.ts` — every operator × pass/fail/unknown, nested `all`/`any`/`not`,
  gates, AICTE pass/fail/unknown, partial cap, formatting.
- `deadlines.test.ts` — IST boundaries, closing day inclusive, 30-day window,
  expected/rolling/unknown, sorting.
- `profile.test.ts`, `scheme.test.ts`, `tracker.test.ts`, `import.test.ts` —
  schema acceptance/rejection, ranges, recursive rule validation, bundle limits.
- `storage.test.ts` — load/save/clear, corrupt JSON, export bundle.
- `profile.test.tsx` — wizard steps, skip, autosave, validation.
- `SchemeCard.test.tsx`, `DetailPage.test.tsx`, `reasons.test.ts`,
  `results.test.ts` — status rendering, grouping, filtering, sorting, counts.
- `tracker.test.ts` — upsert, state changes, note preservation, removal.
- `PrivacyPanel.test.tsx` — export, import success/failure, typed delete.

### Coverage

```text
Statements : 100% (159/159)
Branches   : 100% (125/125)
Functions  : 100% (30/30)
Lines      : 100% (139/139)
```

Coverage is configured to include **only `src/domain/**/*.ts`** — the pure,
framework-free logic. UI coverage is intentionally not claimed as 100%.

### The 14 Playwright tests

| File | Tests |
| --- | --- |
| `flow.spec.ts` | Full wizard → matches → detail → save → reload → tracker; skip-everything flow |
| `privacy.spec.ts` | JSON download; invalid import rejected without data loss; valid import; typed delete clears data |
| `a11y.spec.ts` | axe on 6 routes, fails on serious/critical |
| `screenshots.spec.ts` | Desktop and mobile screenshots for docs |

E2E runs against a production build with `VITE_BASE=/chirak/` and
`--host 127.0.0.1`, so it tests the deployed base path, not the dev server.

### What is not tested

- Manual screen-reader and keyboard-only audits.
- Firefox/WebKit.
- Visual regression thresholds (screenshots are generated, not diffed).
- Real mobile devices.
- localStorage quota failures and storage-disabled browsers.
- Network failure states (the app makes no runtime requests).
- Timezone matrix beyond IST and UTC.
- URL reachability of official portals.
- Load/security scanning.

---

## 16. CI/CD and deployment

### CI (`.github/workflows/ci.yml`)

Two jobs on every push/PR to `main`:

**`ci`**

1. Checkout, Node 22, `npm ci`.
2. `npm run validate:data`.
3. `npx tsc -b`.
4. `npm run lint`.
5. `npm run test:run`.
6. `npm run build`.
7. `test -f dist/404.html` (Pages fallback guard).

**`e2e`**

1. Checkout, Node 22, `npm ci`.
2. `npx playwright install --with-deps chromium`.
3. `npm run e2e`.
4. Upload the Playwright report as an artifact on failure (7-day retention).

### Deploy (`.github/workflows/deploy.yml`)

On push to `main`:

1. `npm ci`.
2. `VITE_BASE=/chirak/ npm run build` (runs `postbuild` → `dist/404.html`).
3. Upload `dist` as a Pages artifact.
4. Deploy with `actions/deploy-pages@v4`.

Permissions are scoped to `contents: read`, `pages: write`, `id-token: write`.
A `pages` concurrency group prevents overlapping deployments.

### Base path and deep links

- Vite `base` is `/` locally and `/chirak/` in CI/Pages.
- React Router’s `basename` is derived from `import.meta.env.BASE_URL`.
- GitHub Pages serves `404.html` for unknown paths; `postbuild.mjs` copies the
  built `index.html` to `dist/404.html`, so React Router can resolve deep links
  such as `/chirak/schemes/aicte-pragati-diploma`.
- **Caveat:** the server still returns HTTP 404 for those URLs (the app renders,
  but crawlers see 404). This is a GitHub Pages limitation without rewrites.

### Deployment gap (honest)

Deploy runs independently of CI on the same push. In this project’s history,
deploy succeeded while CI failed (a timezone-sensitive test). The app was fine,
but the pipelines are not strictly gated. A stronger setup is to trigger deploy
from a successful CI run (`workflow_run`) or duplicate the test steps in deploy.

### Release and repository

- Release: **v0.1.0** (13 Dec 2026).
- 19 commits, each a meaningful slice (scaffold → domain → data → storage →
  shell → wizard → matches → detail → tracker → docs → tests → fixes).
- Repo metadata: description, homepage, 10 topics, MIT license.
- GitHub Pages enabled with workflow builds.

---

## 17. Production bugs and what they taught

These are excellent interview stories because they were found by verification,
not guessed.

### 1. Tailwind CSS was never shipped

`main.tsx` imported fonts but not `./index.css`. The app rendered with almost no
styling. Fixed by importing the stylesheet.

### 2. Base CSS overrode utilities

Base element styles (e.g. `a { color: ... }`) sat outside `@layer base`, so they
beat Tailwind utilities — producing an invisible green-on-green primary CTA.
Fixed by moving base styles into `@layer base`.

### 3. “Not receiving another scholarship” was inverted

The dataset used a `truthy` operator for a negative requirement. A student who
*was* receiving another scholarship could pass the “not receiving” rule. Fixed
to `eq false` and added regression tests. Lesson: encode negative requirements
as explicit equality, not truthiness.

### 4. CSP blocked an inlined font subset

Vite inlined a small woff2 subset as a `data:` URI; `font-src 'self'` blocked it.
Fix: exclude `.woff2` from asset inlining (`assetsInlineLimit` function) and keep
a strict `font-src 'self'`. Also corrected font-family tokens that pointed at
undefined CSS variables, which had silently fallen back to system fonts.

### 5. Dates shifted by a day in UTC

A scheme verified at `2026-12-12T00:00:00+05:30` displayed as **11 Dec 2026** in
UTC CI. Fixed by formatting verification dates with
`timeZone: 'Asia/Kolkata'`. Lesson: date-only domain data must not depend on the
viewer’s timezone.

### 6. E2E passed locally but timed out in CI

Vite preview bound to IPv6 `localhost` while Playwright probed `127.0.0.1`.
Fix: `--host 127.0.0.1`. Locally, `reuseExistingServer` also masked a stale
build; screenshots were byte-identical until a forced fresh run exposed it.

### 7. Deep links returned 404 on GitHub Pages

SPA routes worked in-app but refreshing `/schemes/...` hit Pages’ 404. Fix:
`postbuild` copies `index.html` to `404.html`; CI asserts the file exists.

### 8. Malformed rule trees were not structurally validated

Initially the scheme schema did not recursively validate `criteria`; a typo
could produce a rule that evaluated nonsensically. Fixed with a recursive
`ruleSchema` and tests for unknown fields/malformed trees.

---

## 18. Engineering decisions and trade-offs

| Decision | Why | Cost | Alternative considered |
| --- | --- | --- | --- |
| Curated 10 schemes | Trust, citations, manageable review | Limited coverage | Scrape hundreds (fragile, unverifiable) |
| Deterministic rules | Explainability, testability, no AI hand-waving | Manual rule maintenance | ML recommendation (opaque) |
| Three statuses | Honest with missing data | More UI and copy complexity | Binary eligible/not |
| Partial cap | Never show false Eligible | Two schemes never “Eligible” | Trust unverified terms |
| Local-first, no backend | Privacy, zero hosting cost, simple threat model | No sync, accounts or reminders | Auth + database |
| localStorage | Simple, synchronous, universal | ~5 MB, no queries, readable by same-origin JS | IndexedDB |
| Rule tree DSL | Data-driven, auditable, renderable as reasons | Schema complexity, `as Scheme` casts | Hardcoded functions per scheme |
| React Router | Standard, nested layout, basename support | Needs Pages 404 fallback | Hash routing (ugly URLs) |
| Tailwind v4 tokens | Fast, consistent design system | Utility-heavy markup | CSS Modules / styled-components |
| Single bundle | Simplicity for 10 schemes | 521 KB raw JS, no code splitting | Route-level lazy loading |
| Vitest + Playwright | Fast unit tests + real browser + axe | Two test stacks | Cypress only |
| GitHub Pages | Free, static, CI-native | No headers/rewrites; 404 fallback | Netlify/Cloudflare (better headers) |

---

## 19. Limitations

Be ready to state these without being asked:

1. Only ten schemes; not a complete national database.
2. Two schemes are partial and capped at *Likely*.
3. Deadlines can be extended without notice; the app is a snapshot, not a live
   feed.
4. English-only UI.
5. No reminders, notifications, accounts or cloud sync.
6. No application submission, document verification or payment.
7. Status is advisory; the official portal has final authority.
8. localStorage is not encrypted and is readable on an unlocked device.
9. Runtime reads from localStorage are not schema-validated.
10. Dataset is validated in CI but cast at runtime.
11. Deep links return HTTP 404 on GitHub Pages (content still renders).
12. CSP is meta-only; framing/header protections are unavailable on Pages.
13. No dependency audit/Dependabot gate.
14. No manual screen-reader or cross-browser testing.
15. No code splitting; one large JS chunk.
16. Deploy is not gated on CI success.
17. No analytics, so success metrics are qualitative/out of scope.

---

## 20. Roadmap

- Malayalam UI and transliterated search.
- Local deadline reminders (Notification API; still no account).
- More verified state/central schemes, including renewal flows.
- Runtime validation of localStorage reads.
- Public correction workflow with source links and review dates.
- Route-level code splitting and Latin-only font imports.
- Header-based CSP and `frame-ancestors` on a host that supports headers.
- Dependabot, `npm audit`, pinned Actions.
- Manual accessibility audit with a screen-reader user.
- Optional accounts only if they preserve the local-first model.

---

## 21. File-by-file map

### Application

| File | Responsibility |
| --- | --- |
| `src/main.tsx` | React root, StrictMode, global CSS, font imports |
| `src/app/App.tsx` | `RouterProvider` |
| `src/app/routes.tsx` | Route table + Pages basename |
| `src/app/Layout.tsx` | Sidebar, mobile header/tabs, skip link, titles, route focus |
| `src/index.css` | Tailwind import, design tokens, base layer, motifs, reduced motion |

### Domain

| File | Responsibility |
| --- | --- |
| `src/domain/eligibility/types.ts` | Profile/rule/reason/evaluation types |
| `src/domain/eligibility/engine.ts` | Leaf evaluation, three-valued logic, gates, partial cap, formatting |
| `src/domain/deadlines/deadlines.ts` | IST date logic, deadline buckets, labels |
| `src/domain/schemas/profile.ts` | Profile Zod schema |
| `src/domain/schemas/scheme.ts` | Scheme + recursive rule + window schemas |
| `src/domain/schemas/tracker.ts` | Tracker entry/array schema |
| `src/domain/schemas/import.ts` | Import bundle schema, 100 KB limit |
| `src/domain/schemas/index.ts` | Re-exports |

### Data

| File | Responsibility |
| --- | --- |
| `src/data/schemes/*.json` | Ten curated records |
| `src/data/schemes/index.ts` | Typed import list |

### Features

| File | Responsibility |
| --- | --- |
| `profile/ProfileWizard.tsx` | Three-step form shell, navigation, saved indicator |
| `profile/steps.tsx` | About you / course / location-review fields |
| `profile/useProfileForm.ts` | Form schema, conversion, autosave, validation |
| `schemes/ResultsPage.tsx` | Counts, filters, sorting, empty state |
| `schemes/results.ts` | Evaluation aggregation, filtering, sorting, counts |
| `schemes/SchemeCard.tsx` | Status/deadline/benefit/top reason/save |
| `schemes/DetailPage.tsx` | Detail, grouped reasons, documents, links, save |
| `schemes/reasons.ts` | Group pass/unknown/fail |
| `schemes/DeadlineBadge.tsx` | Deadline label + icon/tone |
| `tracker/TrackerPage.tsx` | Grouped tracker, status, notes, privacy panel |
| `tracker/tracker.ts` | Upsert/remove, timestamping |
| `privacy/PrivacyPanel.tsx` | Export, import, typed delete |

### Components and library

| File | Responsibility |
| --- | --- |
| `components/Button.tsx` | Button + link button variants |
| `components/Card.tsx` | Card, body, header, footer |
| `components/Badge.tsx` | Tones |
| `components/StatusBadge.tsx` | Eligibility + verification badges |
| `components/Field.tsx` | Label, hint, optional, error |
| `components/ConfirmDialog.tsx` | Native modal confirm |
| `components/EmptyState.tsx` | Empty states |
| `components/Logo.tsx` | Brand mark |
| `lib/storage.ts` | localStorage adapter, export/import/delete |
| `lib/copy.ts` | Shared copy strings |
| `lib/format.ts` | INR/percent formatting |
| `lib/form.ts` | Form helpers |

### Pages

| File | Responsibility |
| --- | --- |
| `pages/LandingPage.tsx` | Hero, how it works, demo framing |
| `pages/AboutPage.tsx` | Methodology, sources, exclusions, privacy, limits |
| `pages/NotFoundPage.tsx` | Recovery route |

### Tooling, tests, docs

| File | Responsibility |
| --- | --- |
| `scripts/validate-data.ts` | CI dataset gate |
| `scripts/postbuild.mjs` | `dist/404.html` SPA fallback |
| `e2e/flow.spec.ts` | Main flow + skip flow |
| `e2e/privacy.spec.ts` | Export/import/delete |
| `e2e/a11y.spec.ts` | axe on six routes |
| `e2e/screenshots.spec.ts` | Docs screenshots |
| `playwright.config.ts` | Build/preview server, base URL, retries |
| `vite.config.ts` | Base path, alias, CSP plugin, font inlining policy, Vitest config |
| `.github/workflows/ci.yml` | CI + E2E |
| `.github/workflows/deploy.yml` | Pages deploy |
| `README.md`, `DATA_SOURCES.md`, `SECURITY.md`, `PROJECT_GUIDE.md` | Documentation |

---

## 22. Commands and local setup

```bash
git clone https://github.com/Farisebnuyousuf/chirak.git
cd chirak
npm ci
npm run dev
```

Production preview:

```bash
VITE_BASE=/chirak/ npm run build
VITE_BASE=/chirak/ npm run preview -- --host 127.0.0.1 --port 4173
# http://127.0.0.1:4173/chirak/
```

Verification:

```bash
npm run validate:data    # 10 schemes valid
npx tsc -b               # typecheck
npm run lint             # oxlint
npm run test:run         # 129 tests
npm run test:coverage    # 100% domain coverage
npm run e2e              # 14 Playwright tests (install Chromium first)
```

First-time E2E:

```bash
npx playwright install chromium
```

Build output:

```bash
VITE_BASE=/chirak/ npm run build
ls dist/404.html
```

---

## 23. The five-minute demo script

**0:00–0:30 — Frame it**

> “Chirak helps Kerala polytechnic diploma students answer three questions:
> which scholarships fit, why, and when/where to apply. It is local-first:
> no account, no backend, no analytics.”

**0:30–1:30 — Landing and profile**

- Show the live URL.
- Click “Check my eligibility.”
- Enter the demo profile: SC, female, ₹2,00,000, disability 45%, Computer,
  1st year, Government, AICTE yes, Kerala, no other scholarship.
- Point out that every field is optional and autosaved.

**1:30–2:30 — Matches**

- Show `4 Eligible`, `0 Likely`, `6 Not eligible`, `4 Closing soon`.
- Explain that the four closing-soon schemes close on 31 Dec 2026.
- Filter by “Eligible”, search “Pragati”.

**2:30–3:30 — Detail and reasons**

- Open AICTE Pragati.
- Show “What you meet”, benefit, documents, last verified, official link.
- Open a not-eligible scheme and show the failing reason.

**3:30–4:15 — Tracker and privacy**

- Save Pragati, change to Applied, add a note, reload to prove persistence.
- Export JSON.
- Show the privacy panel and typed `DELETE`.

**4:15–4:45 — Engineering evidence**

- Open the GitHub Actions page: CI and deploy green.
- Mention 129 unit tests, 14 E2E, 100% domain coverage, axe on 6 routes.
- Mention the release `v0.1.0`.

**4:45–5:00 — Honest close**

> “The deliberate limits: ten curated schemes, English only, no reminders, and
> status is advisory. The next step is Malayalam and more verified schemes.”

---

## 24. Interview questions and model answers

### Product

**Q: What is Chirak in one sentence?**
A local-first scholarship eligibility explainer for Kerala polytechnic diploma
students, with deterministic rules, reasons, deadlines and official links.

**Q: Why this niche?**
Diploma students are underserved: most scholarship content is degree-oriented,
scheme variants are easy to confuse, and the information is fragmented across
NSP, e-Grantz and PDFs. A narrow, well-verified dataset is more useful than a
broad, unreliable directory.

**Q: Why only ten schemes?**
Trust. Each record was checked against an official source, and two are marked
partial because their current terms could not be confirmed. Ten cited schemes
with honest statuses beat hundreds of unverified listings.

**Q: Why three statuses instead of eligible/not?**
Because missing data is real. A skipped income or AICTE answer must not become a
false “Eligible” or “Not eligible”. *Likely* is an explicit prompt to confirm.

**Q: What happens if a student skips everything?**
All rules are unknown, so all schemes show *Likely*, and the page explicitly
says nothing has been answered. The app never assumes “no”, “none” or “0”.

**Q: What does “partial” mean?**
At least one material detail — diploma coverage, income ceiling, Kerala route or
dates — was not confirmed. Partial schemes are capped at *Likely* and labelled
“Details unconfirmed”.

**Q: How do you keep data fresh?**
Each record has `lastVerified`. CI validates structure and rejects future
verification dates. Corrections are made by editing JSON with a source link.
There is no scraper, by design.

### Architecture

**Q: Why no backend?**
The task is discovery, not transactions. A backend would add accounts, storage,
breach surface and hosting cost without improving eligibility logic. Local-first
also matches the privacy expectation around income, disability and category data.

**Q: Why localStorage rather than IndexedDB?**
The data is small (a profile and ≤100 tracker entries), synchronous access keeps
the code simple, and export/import covers portability. IndexedDB would be
justified for documents or offline caching, not for this.

**Q: Why a rule tree instead of code per scheme?**
Rule trees are data, so they can be validated, diffed, rendered as reasons and
edited without touching the engine. They also make unknown propagation explicit.

**Q: Why is the domain layer separate?**
It has no React imports, so it is pure and exhaustively testable. That is why
100% domain coverage is achievable and meaningful. It could power a CLI or a
mobile client later.

**Q: How does routing work on GitHub Pages?**
Vite builds with base `/chirak/`; React Router uses the same basename. The
`postbuild` script copies `index.html` to `404.html`, so unknown paths load the
SPA shell and the router resolves the deep link. The server still returns 404,
which is a Pages limitation.

**Q: What would you change at 500 schemes or 100k users?**
Split the dataset into lazy-loaded chunks, add search indexing and pagination,
move verification to a reviewed content pipeline with timestamps, add runtime
schema validation, and consider a small backend for reminders/sync — while
keeping eligibility explainable.

### Eligibility and dates

**Q: Walk me through the eligibility algorithm.**
Check gates first (institution, AICTE, Kerala domicile). A failed gate
short-circuits to *Not eligible*. Otherwise evaluate the rule tree with
three-valued logic: fail dominates `all`, pass dominates `any`, `not` flips
pass/fail but leaves unknown. If the tree fails → not eligible; if unknown →
likely; if everything passes and the scheme is verified → eligible. Partial
schemes are capped at likely.

**Q: Why do gates short-circuit?**
If a student’s institution is not AICTE-approved, listing five criteria failures
adds noise. The blocking requirement is the useful explanation.

**Q: How do you avoid false positives?**
Three mechanisms: missing values are unknown, gate unknowns produce likely, and
partial verification can never be eligible. There is also a regression test for
the inverted “not receiving another scholarship” rule.

**Q: How are deadlines handled?**
As calendar dates in Asia/Kolkata, extracted with `Intl.DateTimeFormat`. The
closing day is inclusive. 1–30 days left is “closing soon”. Unknown windows show
“Date to be announced”, never a guessed date.

**Q: Why does timezone matter?**
A timestamp at midnight IST is the previous day in UTC. CI exposed a one-day
shift in the “last verified” date. Domain dates must be formatted in the
audience’s timezone, not the server’s.

### Security and privacy

**Q: Where is personal data stored?**
Only in `localStorage` under `chirak.profile.v1` and `chirak.tracker.v1`. No
request carries it; there is no backend, cookie, analytics or third-party
script.

**Q: What are the risks of localStorage?**
It is readable by any JavaScript on the same origin and by someone with access
to the unlocked browser; it is not encrypted. The controls are: minimal data
collection, no sensitive identifiers, React escaping, a strict CSP, and
export/delete.

**Q: How do you prevent XSS?**
React escapes text, there is no `dangerouslySetInnerHTML`, notes are rendered as
text, URLs come from validated dataset fields, and the production CSP restricts
scripts to self. No third-party scripts are loaded.

**Q: What does the CSP not cover?**
It is a meta tag, so `frame-ancestors` is ignored and the site could technically
be framed; GitHub Pages cannot set response headers. `style-src` allows inline
styles. Those are documented residual risks.

**Q: How is import secured?**
Size cap (100 KB) before and after reading, JSON parse guard, full Zod schema
with version literal, tracker/note limits, generic errors, and no writes when
validation fails.

**Q: What would you add for a security review?**
Runtime validation of localStorage reads, header-based CSP plus
`frame-ancestors`, Dependabot/audit, SHA-pinned Actions, and a manual
accessibility/security audit.

### Testing and delivery

**Q: How did you test it?**
Data validation, 129 unit/component tests, 14 Playwright tests, axe on six
routes, typecheck and lint — all in CI. Domain coverage is 100%.

**Q: What does 100% coverage mean?**
That every executable statement/branch/function/line in the pure domain layer is
exercised. It does not mean the UI is 100% covered or that the app is bug-free.
Coverage is deliberately scoped to the domain.

**Q: What was the hardest bug?**
The font/CSP issue: Vite inlined a font subset as a data URI, the strict CSP
blocked it, and the font tokens pointed at undefined variables so the app
silently used system fonts. It required checking computed styles in a real
browser, not just reading code.

**Q: What did CI catch that local tests did not?**
A UTC date shift in “last verified”, and an IPv4/IPv6 binding mismatch in the
Playwright preview server. Both were real production risks.

**Q: How is deployment done?**
GitHub Actions builds with `VITE_BASE=/chirak/`, uploads the artifact, and
deploys to Pages. CI separately runs data validation, typecheck, lint, tests,
build and E2E. Release `v0.1.0` is tagged.

**Q: What is the biggest weakness of the delivery pipeline?**
Deploy is not gated on CI success; the workflows run independently on push. I
would trigger deploy from a successful CI run.

### Trade-offs and reflection

**Q: Why not use AI to match scholarships?**
The output must be explainable and testable. A deterministic rule tree can show
exactly why a status was produced and can be regression-tested. AI would add
nondeterminism and hallucination risk to a high-stakes decision.

**Q: Why English only?**
Shipping one polished language in 24 hours beat shipping two half-reviewed ones.
Malayalam is the top roadmap item because it materially improves access.

**Q: What would you do with another week?**
Malayalam, runtime validation, route splitting, manual accessibility testing,
deploy gating, Dependabot, and 10–15 more verified schemes with a correction
workflow.

**Q: How would you measure success?**
Qualitatively at first: can a student correctly explain why a scheme fits, and
do they reach the official portal? Later: scheme-detail → official-link
conversion, correction reports, and return visits — measured without collecting
personal data.

**Q: What are you most proud of?**
The honesty model: blanks produce *Likely*, partial schemes cannot be
*Eligible*, and every status has a reason. That is a product decision enforced
by code and tests, not just copy.

**Q: What would you warn a user about?**
It is advisory, covers ten schemes, dates can change, and the official portal has
the final say. On a shared device, use a private window and delete data
afterwards.

---

## 25. Numbers to remember

| Fact | Value |
| --- | --- |
| Schemes | 10 (6 central, 4 Kerala) |
| Verification | 8 verified, 2 partial |
| AICTE-gated schemes | 3 |
| Kerala-scoped schemes | 4 |
| Dated windows | 6 (4 close 31 Dec 2026, OEC 15 Jan / 15 Feb 2027) |
| Unknown windows | 4 |
| Demo result | 4 eligible, 0 likely, 6 not eligible, 4 closing soon |
| Profile fields | 13, all optional |
| Wizard steps | 3 |
| Rule operators | 8 leaf operators + `all`/`any`/`not` |
| Statuses | 3 |
| Closing-soon threshold | 30 days |
| Import limit | 100 KB |
| Note limit | 500 characters |
| Tracker cap | 100 entries |
| Unit/component tests | 129 across 14 files |
| E2E tests | 14 |
| Axe routes | 6 |
| Domain coverage | 100% (159 statements, 125 branches, 30 functions, 139 lines) |
| Routes | 6 + not-found |
| Commits | 21 |
| Release | v0.1.0, 13 Dec 2026 |
| JS bundle | ~161 KB gzip |
| CSS bundle | ~6.6 KB gzip |
| Build time | under 24 hours |

---

## 26. Safe claims vs claims to avoid

### Safe to say

- “Ten hand-verified schemes, with two explicitly marked partial.”
- “Deterministic eligibility with three statuses and reasons.”
- “129 unit/component tests and 14 Playwright tests.”
- “100% statement, branch, function and line coverage in the domain layer.”
- “axe reports zero serious/critical violations on six routes.”
- “No backend, accounts, cookies, analytics or third-party scripts.”
- “Production build ships a restrictive CSP meta tag.”
- “Deep links work on GitHub Pages through a 404 fallback.”
- “Dates are compared as calendar dates in Asia/Kolkata.”

### Avoid saying

- “WCAG 2.2 AA certified” — it is implemented and automatically checked, not
  certified.
- “All scholarships in India” — it is ten schemes.
- “Real-time deadlines” — it is a verified snapshot.
- “Completely secure” — no app is; state the threat model.
- “100% test coverage” — only the domain layer.
- “Offline app” — data is local, but the app still needs to load.
- “Official partner” — it is independent and links out.
- “AI-powered” — it is deliberately deterministic.

---

## 27. Glossary

| Term | Meaning |
| --- | --- |
| **AICTE** | All India Council for Technical Education |
| **AISHE / UDISE** | Institution codes used by Indian education portals |
| **DBT** | Direct Benefit Transfer (money to a bank account) |
| **DEPwD** | Department of Empowerment of Persons with Disabilities |
| **Diploma** | Technical education route after Class 10 (or lateral entry) |
| **DNT** | De-notified, Nomadic and Semi-Nomadic Tribes |
| **EBC** | Economically Backward Classes |
| **e-Grantz** | Kerala’s scholarship portal for SC/ST/OBC/OEC students |
| **EWS** | Economically Weaker Sections |
| **MoMA** | Ministry of Minority Affairs |
| **NSP** | National Scholarship Portal |
| **OBC / OBC(H)** | Other Backward Classes / OBC (Hindu) |
| **OEC** | Other Eligible Communities (Kerala) |
| **OTR** | One Time Registration (e-Grantz) |
| **Post-matric** | Scholarship for study after Class 10 |
| **RPwD Act 2016** | Rights of Persons with Disabilities Act |
| **SEBC** | Socially and Educationally Backward Classes |
| **UDID** | Unique Disability ID |
| **YASASVI** | PM Young Achievers Scholarship Award Scheme |

---

## 28. Study checklist

Use this to test yourself before the interview.

- [ ] I can explain the problem, the user and the three questions in 60 seconds.
- [ ] I can draw the architecture and state the dependency rule.
- [ ] I can define Eligible, Likely and Not eligible without notes.
- [ ] I can explain three-valued logic for `all`, `any` and `not`.
- [ ] I can explain why gates short-circuit.
- [ ] I can explain the partial-verification cap and why it exists.
- [ ] I can walk through the AICTE Pragati example with and without AICTE
      approval.
- [ ] I can explain IST date handling and the closing-day rule.
- [ ] I can name the ten schemes, or at least the five groups and the two
      partial ones.
- [ ] I can explain where data is stored and what is never collected.
- [ ] I can describe the threat model and the CSP, including its limits.
- [ ] I can explain import validation and typed delete.
- [ ] I can list the accessibility measures and their honest gaps.
- [ ] I can explain the testing pyramid and what 100% coverage does and does not
      mean.
- [ ] I can describe CI/CD, the base path and the 404 fallback.
- [ ] I can tell one production-bug story with cause, fix and lesson.
- [ ] I can name three trade-offs and defend them.
- [ ] I can state five limitations without being prompted.
- [ ] I can run the five-minute demo without reading this file.
- [ ] I can name the next three things I would build.

---

*Chirak is an independent project, not affiliated with AICTE, NSP, e-Grantz or
any government body. Always confirm details on the official portal.*
