# Security and privacy

Chirak is a static, local-first web app. It has no backend, no accounts, no
cookies, no analytics and no third-party scripts. This document describes the
threat model and the controls that are actually implemented.

## Data flow

1. You enter profile answers in the browser.
2. Answers are parsed with Zod and written to `localStorage` under
   `chirak.profile.v1`.
3. Scheme rules and the scheme dataset ship with the static bundle.
4. Eligibility is computed locally. No network request contains profile data.
5. Tracker entries are stored under `chirak.tracker.v1`.
6. “Apply” links open the official government portal in a new tab.

The deployed site cannot read data from another origin, and the project has no
server component that could receive it.

## Threat model

| Threat | Control |
| --- | --- |
| Shared or campus device | Data is local to the browser profile; the UI discloses this and offers delete + export. Private browsing is recommended on shared machines. |
| XSS through user text | React escapes rendered text. No `dangerouslySetInnerHTML` is used. Notes are rendered as text. |
| Malicious import file | Versioned Zod schema, 100 KB size limit, strict field and tracker validation; invalid imports leave existing data untouched. |
| XSS through dataset | Dataset is bundled at build time and validated by `scripts/validate-data.ts`; scheme fields are never injected as HTML. |
| Dependency compromise | Lockfile committed; CI installs with `npm ci`; `npm audit --omit=dev` is recommended before releases. |
| Accidental secret commit | No secrets, API keys or credentials exist in the project. |
| Clickjacking / injection | Production build injects `default-src 'self'` CSP with `object-src 'none'` and `base-uri 'self'`. |
| Tabnabbing | All external links use `target="_blank"` with `rel="noopener noreferrer"`. |

## Data stored

| Key | Contents | Removal |
| --- | --- | --- |
| `chirak.profile.v1` | Optional eligibility answers (category, income, disability, institution, etc.) | Delete button, browser site-data clear, or import of a bundle with `profile: null` |
| `chirak.tracker.v1` | Scheme ids, state (saved/applied/awarded), optional private note, timestamp | Same as above |

No Aadhaar number, bank account, document scan, password or payment data is
collected. The UI explicitly warns against putting such data in notes.

## Import/export

Exports are JSON bundles with `schemaVersion: 1`, an `exportedAt` timestamp,
an optional profile and a tracker array. Imports are validated against the same
Zod schemas and capped at `MAX_IMPORT_BYTES` (100 KB). Error messages are
generic and do not echo file contents. A failed import does not write anything.

## DPDP note

Chirak processes data on the user’s device at the user’s direction. There is no
data fiduciary receiving the data, no cross-border transfer by the app, and no
profiling beyond the deterministic rule evaluation the user requests. Clearing
site data or using the delete control removes the stored data. Browser history
and any downloaded export are outside the app’s control.

## Out of scope

- Malware or a malicious browser extension on the user’s device.
- Someone with access to the unlocked device reading localStorage.
- The security practices of external government portals.
- Accuracy of third-party links after they change; corrections are handled as
  data issues.

## Reporting

Please use GitHub’s private vulnerability reporting on
https://github.com/Farisebnuyousuf/chirak/security/advisories/new, or open a
minimal issue without sensitive details. Do not include personal data or
exploit payloads in a public issue. This is a small independent project with no
bug bounty; good-faith reports are acknowledged as time allows.
