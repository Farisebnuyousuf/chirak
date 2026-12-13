# Data sources

All scheme terms were checked on **12 December 2026**. “Verified” means the
eligibility terms, benefit and application route were confirmed against the
official source below. It does not mean the official portal will approve every
application or that a deadline cannot be extended.

Machine-readable records live in [`src/data/schemes/`](src/data/schemes/). The
build fails if a record is malformed, has a duplicate id, an invalid URL, an
invalid date or a future `lastVerified`.

## Included schemes

| # | Scheme | Scope | Application window | Verification | Official source |
| --- | --- | --- | --- | --- | --- |
| 1 | AICTE Pragati Scholarship — Technical Diploma (girls) | Central | 1 Jun – 31 Dec 2026 | Verified | [NSP](https://scholarships.gov.in/) · [Guidelines (AICTE 2011)](https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2011_G.pdf) |
| 2 | AICTE Saksham Scholarship — Technical Diploma (specially-abled) | Central | 1 Jun – 31 Dec 2026 | Verified | [NSP](https://scholarships.gov.in/) · [Guidelines (AICTE 2013)](https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2013_G.pdf) |
| 3 | AICTE Swanath Scholarship — Technical Diploma | Central | 1 Jun – 31 Dec 2026 | Verified | [NSP](https://scholarships.gov.in/) · [Guidelines (AICTE 3038)](https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_3038_G.pdf) |
| 4 | Post-Matric Scholarship for Students with Benchmark Disabilities (DEPwD) | Central | 25 Jul – 31 Dec 2026 | Verified | [NSP](https://scholarships.gov.in/) · [Guidelines](https://scholarships.gov.in/public/schemeGuidelines/DEPDGuidelines_1.pdf) |
| 5 | SC Post-Matric Scholarship (e-Grantz) | Kerala | Announced on e-Grantz | Verified terms; dates/rates unknown | [e-Grantz](https://egrantz.kerala.gov.in/) |
| 6 | ST Post-Matric Scholarship (e-Grantz) | Kerala | Announced on e-Grantz | Verified terms; dates/rates unknown | [e-Grantz](https://egrantz.kerala.gov.in/) |
| 7 | OEC Post-Matric Educational Assistance — within Kerala | Kerala | Closes 15 Jan 2027 | Verified | [e-Grantz](https://egrantz.kerala.gov.in/) · [OEC circular](https://egrantz.kerala.gov.in/egrantz_uploads/a0b77c26ce26536a5338e55ca12edfd6.pdf) |
| 8 | OEC Post-Matric Educational Assistance — outside Kerala | Kerala | Closes 15 Feb 2027 | Verified | [e-Grantz](https://egrantz.kerala.gov.in/) · [OEC circular](https://egrantz.kerala.gov.in/egrantz_uploads/a0b77c26ce26536a5338e55ca12edfd6.pdf) |
| 9 | PM YASASVI Post-Matric Scholarship for OBC/EBC/DNT | Central | Unknown (Kerala routing) | **Partial** | [NSP guidelines](https://scholarships.gov.in/public/schemeGuidelines/POST_MATRIC_OBC_GUIDELINES.pdf) · [e-Grantz](https://egrantz.kerala.gov.in/) |
| 10 | Post-Matric Scholarship for Minorities (MoMA) | Central | Unknown | **Partial** | [Ministry of Minority Affairs](https://www.minorityaffairs.gov.in/) |

### Verification notes

- **AICTE schemes:** amounts are ₹50,000 per year, up to 3 years (2 years for
  lateral entry). All three require an AICTE-approved institution and no other
  scholarship. Swanath also has a merit component based on Class 10 marks and a
  diploma slot cap; the record does not claim a quota for an individual
  applicant.
- **DEPwD:** fee reimbursement up to ₹1,40,000/year, maintenance allowance,
  book allowance and disability-specific allowances. A UDID consent is required
  before NSP accepts the application.
- **e-Grantz SC/ST/OEC:** the portal does not publish a stable,
  machine-readable rate table. Benefits are described as “as per e-Grantz
  rates” rather than inventing a figure. Deadlines are announced on the
  e-Grantz notice board and are frequently extended.
- **YASASVI:** national guidelines explicitly place a 3-year polytechnic
  diploma in Group 4 (₹5,000/year academic allowance), but the current Kerala
  application route and dates were not confirmed. It is therefore `partial`
  and capped at **Likely**.
- **MoMA minorities:** the ministry page was unreachable during research.
  Diploma coverage, the income ceiling and amounts are unconfirmed. Marked
  `partial`; capped at **Likely**.

## Excluded, with reasons

| Excluded | Why |
| --- | --- |
| Central Sector Scheme of Scholarship (CSSS) | Degree-level only; diploma students are not eligible. |
| AICTE Pragati / Saksham / Swanath — degree variants | Separate schemes from the technical-diploma variants included here. |
| Renewal-only scholarships | Not usable by a first-time diploma applicant; would add noise. |
| Sitaram Jindal Foundation | Current terms and amounts could not be verified from an official source at research time. |
| Buddy4Study and other aggregators | Not official sources. Used only as discovery hints, never as evidence for a rule, amount or date. |
| College-specific / management-quota fee waivers | Not portable across institutions and not consistently published. |

## Sources consulted

- National Scholarship Portal — scheme listings and guideline PDFs:
  https://scholarships.gov.in/
- e-Grantz, Government of Kerala — notices, One Time Registration and OEC
  circular: https://egrantz.kerala.gov.in/
- Ministry of Minority Affairs: https://www.minorityaffairs.gov.in/
- Department of Empowerment of Persons with Disabilities (via NSP guidelines).

## Reporting a correction

Open an issue at
https://github.com/Farisebnuyousuf/chirak/issues with the scheme id, the
incorrect field and a link to the official source. Corrections are applied to
the JSON record and the `lastVerified` date is updated.
