import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PrivacyPanel } from './PrivacyPanel'
import { loadProfile, loadTracker, saveProfile, saveTracker } from '@/lib/storage'

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open')
    }
  }
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('PrivacyPanel', () => {
  it('rejects an invalid import with a friendly message and keeps existing data', async () => {
    const user = userEvent.setup()
    saveProfile({ category: 'sc', familyIncome: 200000 })
    saveTracker([
      {
        schemeId: 'aicte-pragati-diploma',
        state: 'saved',
        updatedAt: '2026-12-12T10:00:00+05:30',
      },
    ])
    render(<PrivacyPanel onImported={vi.fn()} onDeleted={vi.fn()} />)

    const input = screen.getByLabelText(/Import a data file/)
    await user.upload(
      input,
      new File(['this is not json'], 'broken.json', { type: 'application/json' })
    )

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toMatch(/not valid JSON/i)
    expect(loadProfile()).toEqual({ category: 'sc', familyIncome: 200000 })
    expect(loadTracker()).toHaveLength(1)
  })

  it('imports a valid export and notifies the page', async () => {
    const user = userEvent.setup()
    const onImported = vi.fn()
    render(<PrivacyPanel onImported={onImported} onDeleted={vi.fn()} />)

    const bundle = JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-12-12T10:00:00+05:30',
      profile: { category: 'obc', familyIncome: 250000 },
      tracker: [
        {
          schemeId: 'oec-post-matric-kerala',
          state: 'applied',
          updatedAt: '2026-12-12T10:00:00+05:30',
        },
      ],
    })

    await user.upload(
      screen.getByLabelText(/Import a data file/),
      new File([bundle], 'chirak-data.json', { type: 'application/json' })
    )

    await waitFor(() => expect(onImported).toHaveBeenCalled())
    expect(loadProfile()).toEqual({ category: 'obc', familyIncome: 250000 })
    expect(loadTracker()).toHaveLength(1)
  })

  it('requires typing DELETE before deleting local data', async () => {
    const user = userEvent.setup()
    const onDeleted = vi.fn()
    saveProfile({ category: 'st' })
    saveTracker([
      {
        schemeId: 'egrantz-st-post-matric',
        state: 'saved',
        updatedAt: '2026-12-12T10:00:00+05:30',
      },
    ])
    render(<PrivacyPanel onImported={vi.fn()} onDeleted={onDeleted} />)

    await user.click(screen.getByRole('button', { name: /Delete my data/ }))
    const confirm = screen.getByRole('button', { name: 'Delete everything' })
    expect((confirm as HTMLButtonElement).disabled).toBe(true)

    await user.type(screen.getByLabelText('Type DELETE to confirm'), 'DELETE')
    expect((screen.getByRole('button', { name: 'Delete everything' }) as HTMLButtonElement).disabled).toBe(false)
    await user.click(screen.getByRole('button', { name: 'Delete everything' }))

    expect(onDeleted).toHaveBeenCalled()
    expect(loadProfile()).toBeNull()
    expect(loadTracker()).toEqual([])
  })
})
