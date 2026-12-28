import { useState, type FormEvent } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import { useUid } from '@/features/auth'
import { createRoutine } from '../../data/gymRepo'
import { useTranslation } from '@/core/i18n'
import { BottomSheet, Button } from '@/ui'
import { ROUTINE_TEMPLATES, routineNameFor, templateDays, templateName, type RoutineTemplateId } from './routineTemplates'

type Props = {
  readonly open: boolean
  readonly onClose: () => void
  /** The routine exists; open its first day. */
  readonly onCreated: (routineId: string, firstDayId: string) => void
}

const OPTION =
  'flex h-14 cursor-pointer items-center gap-3 rounded-xl border px-4 has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:outline-2 has-focus-visible:outline-accent border-line'

/** Bottom sheet: name + starting template, then create and hand back the new ids. */
export const NewRoutineSheet = ({ open, onClose, onCreated }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  useBackHandler(onClose, open)

  const [name, setName] = useState('')
  const [templateId, setTemplateId] = useState<RoutineTemplateId>('blank')

  const template = ROUTINE_TEMPLATES.find((tpl) => tpl.id === templateId) ?? ROUTINE_TEMPLATES[0]

  const close = () => {
    setName('')
    setTemplateId('blank')
    onClose()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const days = templateDays(template)
    const [firstDay] = days
    if (!firstDay) return // every template has a day; guards the type
    const id = createRoutine(uid, routineNameFor(name, template), days)
    close()
    onCreated(id, firstDay.id)
  }

  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && close()}>
      <BottomSheet className="px-4">
        <Drawer.Title className="pt-1 text-center text-lg font-semibold">{t('routines.names.newRoutine')}</Drawer.Title>
        <Drawer.Description className="sr-only">{t('routines.newSheet.description')}</Drawer.Description>
        <form onSubmit={submit} className="mt-5 space-y-5 pb-4">
          <label className="block space-y-1.5">
            <span className="text-sm text-muted">{t('routines.newSheet.name')}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={routineNameFor('', template)}
              enterKeyHint="done"
              className="h-12 w-full rounded-xl bg-surface-2 px-4 outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent"
            />
          </label>
          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm text-muted">{t('routines.newSheet.startFrom')}</legend>
            {ROUTINE_TEMPLATES.map((tpl) => (
              <label key={tpl.id} className={OPTION}>
                <input
                  type="radio"
                  name="template"
                  value={tpl.id}
                  checked={tpl.id === templateId}
                  onChange={() => setTemplateId(tpl.id)}
                  className="size-4 accent-accent"
                />
                <span className="flex-1 font-medium">{templateName(tpl)}</span>
                <span className="text-sm text-muted">{t('routines.newSheet.days', { count: tpl.days.length })}</span>
              </label>
            ))}
          </fieldset>
          <Button
            submit
            size="lg"
            variant="primary"
            className="w-full"
          >
            {t('routines.newSheet.create')}
          </Button>
        </form>
      </BottomSheet>
    </Drawer.Root>
  )
}
