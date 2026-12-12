import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { profileSchema, type Profile } from '@/domain/schemas'
import { loadProfile, saveProfile } from '@/lib/storage'

const triSchema = z.enum(['yes', 'no', 'unsure'])

export const profileFormSchema = z.object({
  category: z.string(),
  gender: z.string(),
  income: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (!Number.isNaN(Number(value)) &&
          Number(value) >= 0 &&
          Number(value) <= 100000000),
      'Enter a valid yearly income in rupees, or leave it blank.'
    ),
  disability: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (!Number.isNaN(Number(value)) &&
          Number(value) >= 0 &&
          Number(value) <= 100),
      'Enter a disability percentage between 0 and 100, or leave it blank.'
    ),
  minority: triSchema,
  otherScholarship: triSchema,
  branch: z.string(),
  year: z.string(),
  institutionType: z.string(),
  institutionState: z.string(),
  aicteApproved: triSchema,
  domicile: z.string(),
  specialCircumstance: z.string(),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

export const emptyFormValues: ProfileFormValues = {
  category: '',
  gender: '',
  income: '',
  disability: '',
  minority: 'unsure',
  otherScholarship: 'unsure',
  branch: '',
  year: '',
  institutionType: '',
  institutionState: '',
  aicteApproved: 'unsure',
  domicile: '',
  specialCircumstance: '',
}

function triToBool(value: 'yes' | 'no' | 'unsure'): boolean | undefined {
  if (value === 'yes') return true
  if (value === 'no') return false
  return undefined
}

function boolToTri(value: boolean | undefined): 'yes' | 'no' | 'unsure' {
  if (value === true) return 'yes'
  if (value === false) return 'no'
  return 'unsure'
}

const categories = [
  ['general', 'General'],
  ['ews', 'EWS'],
  ['obc', 'OBC'],
  ['oec', 'OEC / OBC(H)'],
  ['sebc', 'SEBC'],
  ['sc', 'SC'],
  ['st', 'ST'],
] as const

const branches = [
  ['civil', 'Civil'],
  ['mechanical', 'Mechanical'],
  ['electrical', 'Electrical'],
  ['electronics', 'Electronics'],
  ['computer', 'Computer'],
  ['automobile', 'Automobile'],
  ['chemical', 'Chemical'],
  ['other', 'Other'],
] as const

export function profileToForm(profile: Profile | null): ProfileFormValues {
  if (!profile) return { ...emptyFormValues }
  return {
    category: profile.category ?? '',
    gender: profile.gender ?? '',
    income:
      profile.familyIncome === undefined ? '' : String(profile.familyIncome),
    disability:
      profile.disabilityPercent === undefined
        ? ''
        : String(profile.disabilityPercent),
    minority: boolToTri(profile.isMinority),
    otherScholarship: boolToTri(profile.receivingOtherScholarship),
    branch: profile.branch ?? '',
    year: profile.year ?? '',
    institutionType: profile.institutionType ?? '',
    institutionState: profile.institutionState ?? '',
    aicteApproved: boolToTri(profile.aicteApproved),
    domicile: profile.domicile ?? '',
    specialCircumstance: profile.specialCircumstance ?? '',
  }
}

export function formToProfile(values: ProfileFormValues): Profile {
  const profile: Profile = {}
  if (values.category) profile.category = values.category as Profile['category']
  if (values.gender) profile.gender = values.gender as Profile['gender']
  if (values.income.trim() !== '') profile.familyIncome = Number(values.income)
  if (values.disability.trim() !== '') {
    profile.disabilityPercent = Number(values.disability)
  }
  const minority = triToBool(values.minority)
  if (minority !== undefined) profile.isMinority = minority
  const other = triToBool(values.otherScholarship)
  if (other !== undefined) profile.receivingOtherScholarship = other
  if (values.branch) profile.branch = values.branch as Profile['branch']
  if (values.year) profile.year = values.year as Profile['year']
  if (values.institutionType) {
    profile.institutionType = values.institutionType as Profile['institutionType']
  }
  if (values.institutionState) {
    profile.institutionState =
      values.institutionState as Profile['institutionState']
  }
  const aicte = triToBool(values.aicteApproved)
  if (aicte !== undefined) profile.aicteApproved = aicte
  if (values.domicile) profile.domicile = values.domicile as Profile['domicile']
  if (values.specialCircumstance) {
    profile.specialCircumstance =
      values.specialCircumstance as Profile['specialCircumstance']
  }
  return profile
}

export interface ProfileFormApi {
  form: UseFormReturn<ProfileFormValues>
  values: ProfileFormValues
  saved: boolean
  goNext: () => Promise<boolean>
  goBack: () => void
  step: number
  setStep: (step: number) => void
  profile: Profile
}

const STEP_FIELDS: (keyof ProfileFormValues)[][] = [
  ['income', 'disability'],
  [],
  [],
]

export function useProfileForm(): ProfileFormApi {
  const initial = useMemo(() => profileToForm(loadProfile()), [])
  const form = useForm<ProfileFormValues>({
    defaultValues: initial,
    mode: 'onTouched',
    resolver: zodResolver(profileFormSchema),
  })
  const [step, setStep] = useState(0)
  const [saved, setSaved] = useState(false)
  const values = form.watch()
  const stepRef = useRef(step)
  stepRef.current = step

  const persist = useCallback((next: ProfileFormValues) => {
    const parsedForm = profileFormSchema.safeParse(next)
    if (!parsedForm.success) return
    const profile = formToProfile(parsedForm.data)
    const parsedProfile = profileSchema.safeParse(profile)
    if (!parsedProfile.success) return
    saveProfile(parsedProfile.data)
    setSaved(true)
  }, [])

  useEffect(() => {
    const subscription = form.watch((next) => {
      persist(next as ProfileFormValues)
    })
    return () => subscription.unsubscribe()
  }, [form, persist])

  const goNext = useCallback(async () => {
    const fields = STEP_FIELDS[stepRef.current] ?? []
    const valid = fields.length === 0 ? true : await form.trigger(fields)
    if (!valid) return false
    setStep((current) => Math.min(current + 1, 2))
    return true
  }, [form])

  const goBack = useCallback(() => {
    setStep((current) => Math.max(current - 1, 0))
  }, [])

  return {
    form,
    values,
    saved,
    goNext,
    goBack,
    step,
    setStep,
    profile: formToProfile(values),
  }
}

export { categories, branches }
