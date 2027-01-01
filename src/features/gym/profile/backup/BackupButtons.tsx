import { Download, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { askConfirm, Button } from '@/ui'
import { dayKey } from '../../log/calendarLogic'
import { backupFileName, countItems, missingFrom, parseBackup, serializeBackup } from './backupLogic'
import { readAccount, writeItems } from './backupRepo'
import { saveTextFile } from './saveTextFile'

type Status =
  | { readonly kind: 'idle' }
  | { readonly kind: 'busy' }
  | { readonly kind: 'done'; readonly text: string }
  | { readonly kind: 'failed'; readonly text: string }

const IDLE: Status = { kind: 'idle' }

/** Export everything to one JSON file; import adds back only what the account is missing. */
export const BackupButtons = () => {
  const { t } = useTranslation()
  const uid = useUid()

  const fileInput = useRef<HTMLInputElement>(null)

  const [status, setStatus] = useState<Status>(IDLE)

  const busy = status.kind === 'busy'

  const run = async (job: () => Promise<Status>, failedText: string) => {
    setStatus({ kind: 'busy' })
    try {
      setStatus(await job())
    } catch (err) {
      console.error('[backup]', err)
      setStatus({ kind: 'failed', text: failedText })
    }
  }

  const exportAll = async (): Promise<Status> => {
    const now = new Date()
    const { data } = await readAccount(uid)
    const saved = await saveTextFile(backupFileName(dayKey(now)), serializeBackup(data, now))
    return saved ? { kind: 'done', text: t('settings.backup.exported', { count: countItems(data) }) } : IDLE
  }

  const importFile = async (file: File): Promise<Status> => {
    const backup = parseBackup(await file.text())
    if (!backup) return { kind: 'failed', text: t('settings.backup.invalid') }
    const missing = missingFrom(backup, (await readAccount(uid)).ids)
    const count = countItems(missing)
    if (count === 0) return { kind: 'done', text: t('settings.backup.nothingMissing') }
    const ok = await askConfirm({
      title: t('settings.backup.confirmTitle', { count }),
      message: t('settings.backup.confirmMessage', {
        workouts: missing.workouts.length,
        routines: missing.routines.length,
        exercises: missing.customExercises.length,
        notes: missing.exerciseNotes.length,
        bodyWeights: missing.bodyWeights.length,
      }),
      confirmLabel: t('settings.backup.import'),
    })
    if (!ok) return IDLE
    await writeItems(uid, missing)
    return { kind: 'done', text: t('settings.backup.imported', { count }) }
  }

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Cleared so picking the same file again still fires a change.
    e.target.value = ''
    if (file) void run(() => importFile(file), t('settings.backup.importFailed'))
  }

  return (
    <div className="space-y-2">
      {/* No `accept`: Android greys out .json files that Drive or email saved with another type. The content is checked. */}
      <input ref={fileInput} type="file" hidden onChange={onPick} />
      {/* The result takes the hint's place, in the same grid cell, so nothing below moves. */}
      <div className="grid *:col-start-1 *:row-start-1">
        <p className={`text-muted ${status.kind === 'idle' ? '' : 'invisible'}`}>{t('settings.backup.hint')}</p>
        <p role="status" className={status.kind === 'failed' ? 'text-danger' : ''}>
          {busy && t('common.loading')}
          {(status.kind === 'done' || status.kind === 'failed') && status.text}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button disabled={busy} onClick={() => void run(exportAll, t('settings.backup.exportFailed'))}>
          <Upload className="size-4" aria-hidden />
          {t('settings.backup.export')}
        </Button>
        <Button disabled={busy} onClick={() => fileInput.current?.click()}>
          <Download className="size-4" aria-hidden />
          {t('settings.backup.import')}
        </Button>
      </div>
    </div>
  )
}
