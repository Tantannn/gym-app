import { formatNumber } from '@/core/i18n'
import type { MetricKind } from '../progressLogic'
import { distanceUnit, formatDuration, metresToDisplay } from '../trackLogic'
import { formatTotal, type WeightUnit } from '../../weight/weightLogic'

/** Stored value (kg / count / seconds / metres) -> label in the user's units. */
export const formatMetric = (kind: MetricKind, value: number, unit: WeightUnit): string => {
  switch (kind) {
    case 'weight':
      return `${formatTotal(value, unit)} ${unit}`
    case 'count':
      return formatNumber(value)
    case 'time':
      return formatDuration(Math.round(value))
    case 'distance':
      return `${formatNumber(metresToDisplay(value, unit))} ${distanceUnit(unit)}`
  }
}
