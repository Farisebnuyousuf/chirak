import { useRef, useState } from 'react'
import { Download, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Card, CardBody, CardHeader } from '@/components/Card'
import {
  ImportError,
  buildExport,
  clearAllData,
  loadProfile,
  loadTracker,
  parseImportBundle,
  saveProfile,
  saveTracker,
} from '@/lib/storage'
import { MAX_IMPORT_BYTES } from '@/domain/schemas'

interface PrivacyPanelProps {
  onImported: () => void
  onDeleted: () => void
}

function readFile(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

export function PrivacyPanel({ onImported, onDeleted }: PrivacyPanelProps) {
  const [message, setMessage] = useState<
    { kind: 'success' | 'error'; text: string } | null
  >(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function handleDownload() {
    const json = buildExport(loadProfile(), loadTracker())
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'chirak-data.json'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    setMessage({ kind: 'success', text: 'Your data file was downloaded.' })
  }

  async function handleImport(file: File | undefined) {
    if (!file) return
    setMessage(null)
    try {
      if (file.size > MAX_IMPORT_BYTES) {
        throw new ImportError('Import file is too large (max 100 KB).')
      }
      const text = await readFile(file)
      const bundle = parseImportBundle(text)
      if (bundle.profile) saveProfile(bundle.profile)
      else clearAllData()
      saveTracker(bundle.tracker)
      onImported()
      setMessage({
        kind: 'success',
        text: `Imported ${bundle.tracker.length} tracker entr${
          bundle.tracker.length === 1 ? 'y' : 'ies'
        } and your profile.`,
      })
    } catch (error) {
      const text =
        error instanceof ImportError
          ? error.message
          : 'Could not read that file. Your existing data was not changed.'
      setMessage({ kind: 'error', text })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function handleDelete() {
    clearAllData()
    setDialogOpen(false)
    setConfirmText('')
    setMessage({ kind: 'success', text: 'All Chirak data was deleted from this browser.' })
    onDeleted()
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <h2 className="text-xl">Your data and privacy</h2>
      </CardHeader>
      <CardBody className="pt-3">
        <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
          <ShieldCheck aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-primary" />
          Profile and tracker live in this browser’s local storage. There is no
          account, no server and no analytics. Clearing site data removes
          everything; so does the delete button below.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={handleDownload}>
            <Download aria-hidden="true" size={16} />
            Download my data (JSON)
          </Button>

          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-base border border-[#d8d2c4] bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
            <Upload aria-hidden="true" size={16} />
            Import a data file
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) => void handleImport(event.target.files?.[0])}
            />
          </label>

          <Button variant="danger" onClick={() => setDialogOpen(true)}>
            <Trash2 aria-hidden="true" size={16} />
            Delete my data
          </Button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          Import replaces your current profile and tracker. Files must be Chirak
          JSON exports under 100 KB.
        </p>

        {message && (
          <p
            role={message.kind === 'error' ? 'alert' : 'status'}
            className={`mt-3 rounded-base px-3 py-2 text-sm font-medium ${
              message.kind === 'error'
                ? 'bg-[#fbece6] text-[#7c3f22]'
                : 'bg-[#e7f4ec] text-[#0b5d3b]'
            }`}
          >
            {message.text}
          </p>
        )}
      </CardBody>

      <ConfirmDialog
        open={dialogOpen}
        title="Delete all Chirak data?"
        confirmLabel="Delete everything"
        danger
        confirmDisabled={confirmText !== 'DELETE'}
        onClose={() => {
          setDialogOpen(false)
          setConfirmText('')
        }}
        onConfirm={handleDelete}
      >
        <p>
          This removes your profile and tracker from this browser. It cannot be
          undone unless you downloaded a backup.
        </p>
        <label htmlFor="delete-confirmation" className="mt-4 block text-sm font-semibold text-ink">
          Type DELETE to confirm
        </label>
        <input
          id="delete-confirmation"
          type="text"
          autoComplete="off"
          value={confirmText}
          onChange={(event) => setConfirmText(event.target.value)}
          className="mt-1 block min-h-11 w-full rounded-base border border-[#cfc8b8] bg-surface px-3 py-2 text-base"
        />
      </ConfirmDialog>
    </Card>
  )
}
