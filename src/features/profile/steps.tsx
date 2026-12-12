import type { UseFormReturn } from 'react-hook-form'
import { Field } from '@/components/Field'
import { fieldDescribedBy, inputClass } from '@/lib/form'
import type { ProfileFormValues } from './useProfileForm'
import { branches, categories } from './useProfileForm'
import { CheckCircle2, Circle } from 'lucide-react'

interface StepProps {
  form: UseFormReturn<ProfileFormValues>
}

function Select({
  form,
  name,
  label,
  hint,
  options,
  placeholder = 'Prefer not to say',
}: StepProps & {
  name: keyof ProfileFormValues
  label: string
  hint: string
  options: readonly (readonly [string, string])[]
  placeholder?: string
}) {
  const id = `profile-${name}`
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <select
        id={id}
        className={inputClass}
        aria-describedby={fieldDescribedBy(id, hint)}
        {...form.register(name)}
      >
        <option value="">{placeholder}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </Field>
  )
}

function TriField({
  form,
  name,
  label,
  hint,
}: StepProps & {
  name: 'minority' | 'otherScholarship' | 'aicteApproved'
  label: string
  hint: string
}) {
  const current = form.watch(name)
  const id = `profile-${name}`
  return (
    <fieldset aria-describedby={`${id}-hint`}>
      <legend className="text-sm font-semibold text-ink">{label}</legend>
      <p id={`${id}-hint`} className="mt-1 text-xs leading-relaxed text-muted">
        {hint}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(
          [
            ['yes', 'Yes'],
            ['no', 'No'],
            ['unsure', 'Not sure'],
          ] as const
        ).map(([value, text]) => (
          <label
            key={value}
            className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-base border px-3 py-2 text-sm font-medium ${
              current === value
                ? 'border-primary bg-[#e7efe9] text-primary'
                : 'border-[#cfc8b8] bg-surface text-muted'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={current === value}
              onChange={() => form.setValue(name, value, { shouldDirty: true })}
              className="h-4 w-4 accent-[#0f5132]"
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function AboutStep({ form }: StepProps) {
  const incomeId = 'profile-income'
  const disabilityId = 'profile-disability'
  const incomeError = form.formState.errors.income?.message
  const disabilityError = form.formState.errors.disability?.message

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          form={form}
          name="category"
          label="Community category"
          hint="Kerala and central schemes are reserved by category. “Prefer not to say” is fine — schemes that need it will show as Likely, not Eligible."
          options={categories}
        />
        <Select
          form={form}
          name="gender"
          label="Gender"
          hint="A few schemes (such as AICTE Pragati) are only for girl students."
          options={[
            ['female', 'Female'],
            ['male', 'Male'],
            ['other', 'Other'],
            ['undisclosed', 'Prefer not to say'],
          ]}
          placeholder="Prefer not to say"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Family income (per year)"
          htmlFor={incomeId}
          hint="Most schemes have an income ceiling. Enter the yearly family income in rupees."
          error={incomeError}
        >
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted"
            >
              ₹
            </span>
            <input
              id={incomeId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 250000"
              className={`${inputClass} pl-7`}
              aria-describedby={fieldDescribedBy(incomeId, 'Most schemes have an income ceiling. Enter the yearly family income in rupees.', incomeError)}
              aria-invalid={incomeError ? true : undefined}
              {...form.register('income')}
            />
          </div>
        </Field>

        <Field
          label="Disability percentage"
          htmlFor={disabilityId}
          hint="Disability scholarships usually need at least 40%. Leave blank if not applicable."
          error={disabilityError}
        >
          <input
            id={disabilityId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 40"
            className={inputClass}
            aria-describedby={fieldDescribedBy(disabilityId, 'Disability scholarships usually need at least 40%. Leave blank if not applicable.', disabilityError)}
            aria-invalid={disabilityError ? true : undefined}
            {...form.register('disability')}
          />
        </Field>
      </div>

      <TriField
        form={form}
        name="minority"
        label="Do you belong to a notified minority community?"
        hint="Some central schemes are only for notified minority communities."
      />
    </div>
  )
}

export function CourseStep({ form }: StepProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          form={form}
          name="branch"
          label="Branch"
          hint="Used for context only — no current scheme rule filters by branch."
          options={branches}
          placeholder="Prefer not to say"
        />
        <Select
          form={form}
          name="year"
          label="Year of study"
          hint="Some schemes are for first-year or lateral-entry students only."
          options={[
            ['1', 'First year'],
            ['2', 'Second year'],
            ['3', 'Third year'],
          ]}
          placeholder="Prefer not to say"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          form={form}
          name="institutionType"
          label="Institution type"
          hint="Government, aided and private polytechnics can all qualify."
          options={[
            ['govt', 'Government'],
            ['aided', 'Aided'],
            ['private', 'Private / self-financing'],
          ]}
          placeholder="Prefer not to say"
        />
        <TriField
          form={form}
          name="aicteApproved"
          label="Is your institution AICTE-approved?"
          hint="AICTE schemes need this. “Not sure” keeps them as Likely — never Eligible."
        />
      </div>

      <TriField
        form={form}
        name="otherScholarship"
        label="Are you receiving another scholarship this year?"
        hint="Most schemes do not allow holding another scholarship at the same time."
      />
    </div>
  )
}

export function LocationReviewStep({ form }: StepProps) {
  const rows: [string, string][] = [
    ['Category', form.watch('category') ? labelFor(categories, form.watch('category')) : 'Not answered'],
    ['Gender', form.watch('gender') || 'Not answered'],
    ['Family income', form.watch('income') ? `₹${Number(form.watch('income')).toLocaleString('en-IN')} per year` : 'Not answered'],
    ['Disability', form.watch('disability') ? `${form.watch('disability')}%` : 'Not answered'],
    ['Minority community', triLabel(form.watch('minority'))],
    ['Branch', form.watch('branch') ? labelFor(branches, form.watch('branch')) : 'Not answered'],
    ['Year', form.watch('year') ? `Year ${form.watch('year')}` : 'Not answered'],
    ['Institution type', form.watch('institutionType') || 'Not answered'],
    ['AICTE approved', triLabel(form.watch('aicteApproved'))],
    ['Other scholarship', triLabel(form.watch('otherScholarship'))],
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          form={form}
          name="domicile"
          label="Domicile"
          hint="Kerala schemes usually require Kerala domicile."
          options={[
            ['kerala', 'Kerala'],
            ['other', 'Other state'],
          ]}
          placeholder="Prefer not to say"
        />
        <Select
          form={form}
          name="institutionState"
          label="Where is your institution?"
          hint="OEC assistance has different deadlines inside and outside Kerala."
          options={[
            ['kerala', 'In Kerala'],
            ['outside', 'Outside Kerala'],
          ]}
          placeholder="Prefer not to say"
        />
      </div>

      <Select
        form={form}
        name="specialCircumstance"
        label="Special circumstance (optional)"
        hint="AICTE Swanath supports orphans, COVID-bereaved students, martyr’s wards and critical-illness families."
        options={[
          ['orphan', 'Orphan'],
          ['covid_bereaved', 'Parent died of COVID-19'],
          ['martyr_ward', 'Ward of a martyr'],
          ['critical_illness_family', 'Parent has a critical illness'],
          ['other', 'Other'],
          ['none', 'None of these'],
          ['unknown', 'Prefer not to say'],
        ]}
        placeholder="Prefer not to say"
      />

      <div className="rounded-soft border border-[#e4ddcd] bg-[#fbf8f1] p-5">
        <h3 className="text-lg">Review your answers</h3>
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-[#efe9db] py-1.5 last:border-0">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
          <CheckCircle2 aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-primary" />
          Blank answers are allowed. Schemes that depend on a blank answer show as
          “Likely eligible”, never “Eligible” — so you always know what is certain.
        </p>
      </div>

      <div className="flex gap-2 rounded-soft border border-[#dfe8e2] bg-[#f2f7f4] p-4 text-sm leading-relaxed text-[#335145]">
        <Circle aria-hidden="true" size={8} className="mt-2 shrink-0 fill-primary text-primary" />
        <p>
          Your answers stay in this browser. No account, no server, no upload.
          You can export or delete everything from your tracker at any time.
        </p>
      </div>
    </div>
  )
}

function labelFor(
  options: readonly (readonly [string, string])[],
  value: string
): string {
  return options.find(([key]) => key === value)?.[1] ?? value
}

function triLabel(value: 'yes' | 'no' | 'unsure'): string {
  if (value === 'yes') return 'Yes'
  if (value === 'no') return 'No'
  return 'Not answered'
}
