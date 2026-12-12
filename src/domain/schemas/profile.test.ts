import { describe, it, expect } from 'vitest'
import { profileSchema } from './profile'

describe('profileSchema', () => {
  it('accepts an empty profile (all fields optional)', () => {
    expect(profileSchema.safeParse({}).success).toBe(true)
  })

  it('accepts category, gender, income, disability', () => {
    const result = profileSchema.safeParse({
      category: 'sc',
      gender: 'female',
      familyIncome: 800000,
      disabilityPercent: 40,
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.familyIncome).toBe(800000)
      expect(result.data.disabilityPercent).toBe(40)
    }
  })

  it('rejects negative family income', () => {
    const result = profileSchema.safeParse({ familyIncome: -1 })
    expect(result.success).toBe(false)
  })

  it('rejects disability percent above 100', () => {
    const result = profileSchema.safeParse({ disabilityPercent: 101 })
    expect(result.success).toBe(false)
  })

  it('rejects invalid category', () => {
    const result = profileSchema.safeParse({ category: 'alien' })
    expect(result.success).toBe(false)
  })
})
