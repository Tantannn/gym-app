import { ChevronDown, Dumbbell, Sun, Timer } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, SettingsGroup, SettingsScreen, Switch, TrophyIcon } from '@/ui'
import { AccessNotice } from '../../alerts/alarm/AccessNotice'
import { AlarmRows } from '../../alerts/alarm/AlarmRows'
import { AnchoredPopover } from '../../exercise-card/header/AnchoredPopover'
import { MAX_REST_SEC } from '../../types'
import { DurationPicker } from '../clock/DurationPicker'
import { REST_PRESETS } from '../clock/restPresets'
import { UnitRows } from '../../weight/UnitRows'
import { formatDuration } from '../sessionLogic'
import { setWorkoutPrefs, useWorkoutPrefs } from './workoutPrefs'

const DefaultRestRow = () => {
  const { t } = useTranslation()
  const { defaultRestSec } = useWorkoutPrefs()

  const value = defaultRestSec === 0 ? t('settings.alert.off') : formatDuration(defaultRestSec)
  return (
    <AnchoredPopover
      label={`${t('workout.settings.defaultRest')}: ${value}`}
      triggerClassName="flex min-h-14 w-full items-center gap-3 px-4 text-left focus-visible:-outline-offset-2"
      trigger={
        <>
          <IconTile icon={Timer} tone="accent" />
          <span className="min-w-0 flex-1">{t('workout.settings.defaultRest')}</span>
          <span className="text-muted tabular-nums">{value}</span>
          <ChevronDown className="size-5 text-muted" aria-hidden />
        </>
      }
    >
      {() => (
        <div className="w-56 p-2">
          <DurationPicker
            sec={defaultRestSec}
            minSec={0}
            maxSec={MAX_REST_SEC}
            presets={REST_PRESETS}
            onChange={(sec) => setWorkoutPrefs({ defaultRestSec: sec })}
          />
        </div>
      )}
    </AnchoredPopover>
  )
}

/** Settings page for workouts, opened from a running workout and from the app settings. */
export const WorkoutSettings = ({ onClose }: { readonly onClose: () => void }) => {
  const { t } = useTranslation()
  const prefs = useWorkoutPrefs()

  return (
    <SettingsScreen title={t('workout.settings.title')} onClose={onClose}>
      <SettingsGroup title={t('workout.settings.restTimer')}>
        <DefaultRestRow />
        <AccessNotice />
        <AlarmRows kind="rest" />
      </SettingsGroup>
      <SettingsGroup title={t('workout.timer.timer')}>
        <AlarmRows kind="timer" />
      </SettingsGroup>
      <SettingsGroup title={t('workout.settings.during')}>
        <Switch
          icon={<IconTile icon={Sun} tone="gold" />}
          label={t('workout.settings.keepAwake')}
          hint={t('workout.settings.keepAwakeHint')}
          checked={prefs.keepAwake}
          onChange={(v) => setWorkoutPrefs({ keepAwake: v })}
        />
        <Switch
          icon={<IconTile icon={Dumbbell} tone="accent" />}
          label={t('exerciseCard.plates.title')}
          hint={t('workout.settings.platesHint')}
          checked={prefs.plateCalculator}
          onChange={(v) => setWorkoutPrefs({ plateCalculator: v })}
        />
        <Switch
          icon={<IconTile icon={TrophyIcon} tone="fire" />}
          label={t('workout.settings.prAlert')}
          hint={t('workout.settings.prAlertHint')}
          checked={prefs.prAlert}
          onChange={(v) => setWorkoutPrefs({ prAlert: v })}
        />
      </SettingsGroup>
      <SettingsGroup title={t('settings.units')}>
        <UnitRows />
      </SettingsGroup>
    </SettingsScreen>
  )
}
