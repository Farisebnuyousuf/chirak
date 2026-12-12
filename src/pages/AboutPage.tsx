import { ExternalLink, ShieldCheck } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/Card'
import { DATA_CHECKED_LABEL, DEMO_DISCLAIMER } from '@/lib/copy'

const sources = [
  {
    name: 'National Scholarship Portal',
    url: 'https://scholarships.gov.in/',
    note: 'AICTE Pragati, Saksham and Swanath (technical diploma), DEPwD disability, PM YASASVI OBC, MoMA minorities.',
  },
  {
    name: 'e-Grantz, Government of Kerala',
    url: 'https://egrantz.kerala.gov.in/',
    note: 'SC/ST post-matric, OEC post-matric inside and outside Kerala, and the Kerala application route for several central schemes.',
  },
  {
    name: 'Ministry of Minority Affairs',
    url: 'https://www.minorityaffairs.gov.in/',
    note: 'Post-matric scholarship for notified minority communities. The ministry page was unreachable during research, so this entry is marked partial.',
  },
]

const excluded = [
  ['Central Sector Scheme of Scholarship (CSSS)', 'Degree-level only. Diploma students are not eligible, so it is not shown.'],
  ['AICTE Pragati / Saksham / Swanath — degree variants', 'The degree and diploma schemes are separate. Only the technical diploma variants are included.'],
  ['Renewal-only schemes', 'A first-time diploma applicant cannot use them; renewal-only entries would add noise.'],
  ['Sitaram Jindal Foundation', 'Terms and current amounts could not be verified from an official source at the time of research.'],
  ['Aggregator listings (for example Buddy4Study)', 'Not an official source. Chirak links only to government portals and verified official PDFs.'],
  ['College-specific or management-quota fee waivers', 'Not portable across institutions and not consistently published.'],
]

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl tracking-tight sm:text-4xl">About Chirak</h1>
      <p className="mt-2 text-lg leading-relaxed text-muted">
        Chirak is an independent directory that helps Kerala polytechnic diploma
        students find post-matric scholarships they can actually use — with an
        honest eligibility status instead of a maybe.
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-soft border border-[#dfe8e2] bg-[#f2f7f4] p-4 text-sm leading-relaxed text-[#335145]">
        <ShieldCheck aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
        <p>
          Chirak is not a government portal and has no connection to the
          schemes listed. It never asks for documents, payments or bank details,
          and it does not submit applications. You always apply on the official
          portal.
        </p>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="text-xl">How eligibility is decided</h2>
        </CardHeader>
        <CardBody className="space-y-4 pt-3 text-sm leading-relaxed text-muted">
          <p>
            Every scheme is stored as a rule tree: gates (institution type,
            Kerala scope, AICTE approval) plus criteria (category, income,
            disability, gender or special circumstance). Your answers are
            evaluated with those rules entirely in your browser.
          </p>
          <dl className="space-y-3">
            <div>
              <dt className="font-semibold text-ink">Eligible</dt>
              <dd>Every listed rule passes and every answer is known.</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Likely eligible</dt>
              <dd>
                Rules pass, but something is unknown — a skipped answer, an
                unconfirmed detail, or a scheme that has not been fully verified.
                Likely is a prompt to check, never a promise.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Not eligible</dt>
              <dd>At least one rule fails based on an answer you gave.</dd>
            </div>
          </dl>
          <p>
            Blank answers are deliberately kept blank. The app never assumes a
            “no” or a “none” on your behalf. Two schemes are marked{' '}
            <strong className="text-ink">partial</strong> because their diploma
            coverage or current Kerala route could not be confirmed; they can
            never display as Eligible.
          </p>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">Sources and verification</h2>
        </CardHeader>
        <CardBody className="pt-3">
          <p className="text-sm leading-relaxed text-muted">
            Eligibility terms, dates, benefits and links were checked against
            official government sources on 12 December 2026. Listing on an
            aggregator was never treated as proof.
          </p>
          <ul className="mt-4 space-y-3">
            {sources.map((source) => (
              <li key={source.name} className="text-sm leading-relaxed">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-2 hover:underline"
                >
                  {source.name}
                  <ExternalLink aria-hidden="true" size={13} />
                </a>
                <p className="mt-0.5 text-muted">{source.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            The full source table, including each scheme’s verification state and
            last-checked date, lives in{' '}
            <a
              href="https://github.com/Farisebnuyousuf/chirak/blob/main/DATA_SOURCES.md"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2"
            >
              DATA_SOURCES.md
            </a>
            .
          </p>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">Privacy model</h2>
        </CardHeader>
        <CardBody className="space-y-3 pt-3 text-sm leading-relaxed text-muted">
          <p>
            There is no account, no backend and no analytics. Your profile and
            tracker are stored in this browser under namespaced keys
            (<code className="rounded bg-[#f0ece1] px-1 py-0.5 text-xs">chirak.profile.v1</code>,{' '}
            <code className="rounded bg-[#f0ece1] px-1 py-0.5 text-xs">chirak.tracker.v1</code>).
            Nothing is transmitted when you use the app.
          </p>
          <p>
            You can download a JSON copy, import it into another browser, or
            delete everything from the tracker page. A shared campus computer can
            still retain browser history; use a private window on shared devices.
            Do not type Aadhaar, bank account or document numbers into notes.
          </p>
          <p>
            Import files are validated against a versioned schema with a 100 KB
            limit. Invalid files show an error and leave existing data untouched.
          </p>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">What is not included, and why</h2>
        </CardHeader>
        <CardBody className="pt-3">
          <dl className="space-y-3 text-sm leading-relaxed">
            {excluded.map(([name, reason]) => (
              <div key={name}>
                <dt className="font-semibold text-ink">{name}</dt>
                <dd className="text-muted">{reason}</dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">Limitations and roadmap</h2>
        </CardHeader>
        <CardBody className="space-y-3 pt-3 text-sm leading-relaxed text-muted">
          <p>
            The dataset is ten hand-checked schemes, not every scholarship in
            India. Deadlines change and are sometimes extended without notice.
            The interface is English-only, and there are no reminders or email
            notifications.
          </p>
          <p>
            Next: Malayalam, optional deadline reminders, saved search profiles,
            more verified state and central schemes, and a review workflow so
            students can report a stale date. Accounts are deliberately out of
            scope for this version.
          </p>
          <p>
            Found a wrong date or a missing scheme? Open an issue at{' '}
            <a
              href="https://github.com/Farisebnuyousuf/chirak/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2"
            >
              github.com/Farisebnuyousuf/chirak/issues
            </a>
            . Please include the official source.
          </p>
        </CardBody>
      </Card>

      <p className="mt-6 text-xs leading-relaxed text-muted">
        {DATA_CHECKED_LABEL}. {DEMO_DISCLAIMER}
      </p>
    </div>
  )
}
