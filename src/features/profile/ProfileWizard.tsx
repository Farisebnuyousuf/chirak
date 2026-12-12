import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { useProfileForm } from './useProfileForm'
import { AboutStep, CourseStep, LocationReviewStep } from './steps'

const steps = [
  { title: 'About you', short: 'You' },
  { title: 'Your course', short: 'Course' },
  { title: 'Location & review', short: 'Review' },
]

export function ProfileWizard() {
  const { form, saved, goNext, goBack, step, setStep } = useProfileForm()
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const moved = await goNext()
    if (!moved) return
    if (step === steps.length - 1) {
      navigate('/schemes')
    }
  }

  function handleSkip() {
    if (step === steps.length - 1) {
      navigate('/schemes')
      return
    }
    setStep(Math.min(step + 1, steps.length - 1))
  }

  const isLast = step === steps.length - 1
  const headingId = `step-${step}-heading`

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl tracking-tight sm:text-4xl">Your profile</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Three short steps. Every question is optional — skip anything you are
        unsure about. Nothing leaves this browser.
      </p>

      <ol className="mt-7 flex items-center gap-2" aria-label="Profile steps">
        {steps.map((item, index) => {
          const state =
            index === step ? 'current' : index < step ? 'done' : 'upcoming'
          return (
            <li key={item.title} className="flex flex-1 items-center gap-2">
              <span
                aria-current={state === 'current' ? 'step' : undefined}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  state === 'done'
                    ? 'bg-primary text-white'
                    : state === 'current'
                      ? 'border-2 border-primary bg-surface text-primary'
                      : 'border border-[#d8d2c4] bg-surface text-muted'
                }`}
              >
                {state === 'done' ? (
                  <CheckCircle2 aria-hidden="true" size={16} />
                ) : (
                  index + 1
                )}
                <span className="sr-only">
                  {item.title}
                  {state === 'current' ? ' (current step)' : ''}
                </span>
              </span>
              <span
                className={`hidden text-sm font-semibold sm:block ${
                  state === 'current' ? 'text-ink' : 'text-muted'
                }`}
              >
                {item.short}
              </span>
              {index < steps.length - 1 && (
                <span aria-hidden="true" className="h-px flex-1 bg-[#e0d9c9]" />
              )}
            </li>
          )
        })}
      </ol>

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <section
          aria-labelledby={headingId}
          className="rounded-soft border border-[#e4ddcd] bg-surface p-5 sm:p-7"
        >
          <h2 id={headingId} className="text-2xl">
            {steps[step].title}
          </h2>
          <div className="mt-1 flex min-h-5 items-center gap-2 text-xs font-medium text-muted" aria-live="polite">
            {saved ? (
              <>
                <CheckCircle2 aria-hidden="true" size={14} className="text-eligible" />
                Saved in this browser
              </>
            ) : (
              'Saved automatically as you type'
            )}
          </div>

          <div className="mt-6">
            {step === 0 && <AboutStep form={form} />}
            {step === 1 && <CourseStep form={form} />}
            {step === 2 && <LocationReviewStep form={form} />}
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="secondary" onClick={goBack}>
                <ChevronLeft aria-hidden="true" size={17} />
                Back
              </Button>
            )}
            {step > 0 && !isLast && (
              <Button variant="ghost" onClick={handleSkip}>
                Skip this step
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {step === 0 && (
              <Button variant="ghost" onClick={handleSkip}>
                Skip for now
              </Button>
            )}
            <Button type="submit">
              {isLast ? 'See my matches' : 'Next'}
              <ChevronRight aria-hidden="true" size={17} />
            </Button>
          </div>
        </div>
      </form>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Tip: leaving an answer blank is safer than guessing. Chirak will show a
        scheme as “Likely eligible” instead of “Eligible” when a rule depends on
        something you skipped.
      </p>
    </div>
  )
}
