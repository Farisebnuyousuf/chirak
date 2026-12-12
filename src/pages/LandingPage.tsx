import { ArrowRight, CalendarCheck2, ListChecks, ShieldCheck } from 'lucide-react'
import { LinkButton } from '@/components/Button'
import { Card, CardBody } from '@/components/Card'
import { DATA_CHECKED_LABEL, DEMO_DISCLAIMER } from '@/lib/copy'

const steps = [
  {
    Icon: ListChecks,
    title: 'Answer a few questions',
    body: 'Category, income, institution, disability — all optional. Skip anything you are unsure about.',
  },
  {
    Icon: CalendarCheck2,
    title: 'See what fits, and why',
    body: 'Every scheme shows a status, the reasons behind it, and whether the window is closing soon.',
  },
  {
    Icon: ShieldCheck,
    title: 'Track and apply officially',
    body: 'Save what you like, then apply on the official portal. Chirak never asks for documents or payments.',
  },
]

export function LandingPage() {
  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#e4ddcd] bg-surface px-3 py-1 text-xs font-semibold text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            {DATA_CHECKED_LABEL}
          </p>
          <h1 className="mt-5 text-4xl leading-[1.08] tracking-tight sm:text-5xl">
            Every scholarship you can actually get.
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Chirak sorts post-matric scholarships for Kerala polytechnic diploma
            students into three honest answers: eligible, likely eligible, or not
            eligible — with the reason for each.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton to="/profile">
              Check my eligibility
              <ArrowRight aria-hidden="true" size={18} />
            </LinkButton>
            <LinkButton to="/schemes" variant="secondary">
              Browse all schemes
            </LinkButton>
          </div>
          <p className="mt-4 text-sm text-muted">
            No account. No uploads. About 3 minutes.
          </p>
        </div>

        <Card className="bg-[#fbf8f1]">
          <CardBody>
            <div aria-hidden="true" className="motif mb-5" />
            <h2 className="text-lg">Built for diploma students, not degrees</h2>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Polytechnic and technical diploma schemes only — degree-only
                scholarships are left out, not padded in.
              </li>
              <li className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Verified dates, amounts and official application links. Unknown
                details are labelled as unknown, not guessed.
              </li>
              <li className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Your answers are saved only in this browser. Delete them any time
                from your tracker.
              </li>
            </ul>
          </CardBody>
        </Card>
      </div>

      <div aria-hidden="true" className="motif my-12" />

      <section aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="text-2xl">
          How it works
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {steps.map(({ Icon, title, body }, index) => (
            <Card key={title}>
              <CardBody>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7efe9] text-primary">
                    <Icon aria-hidden="true" size={18} />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="mt-3 text-lg">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
        {DEMO_DISCLAIMER}
      </p>
    </div>
  )
}
