import { describe, expect, it, vi } from 'vitest'

vi.mock('@/shared/api/api', () => ({ fetching: vi.fn() }))
vi.mock(
	'@/entities/devices/deviceMonitoring/infra/hook/useGetAllDeviceMonitoring',
	() => ({ useGetAllDeviceMonitorings: vi.fn() })
)
vi.mock(
	'@/entities/locations/locationMonitoring/infra/hook/useGetAllLocationMonitoring',
	() => ({ useGetAllLocationMonitorings: vi.fn() })
)

import { formatDurationSeconds } from './useGlobalUptimeDashboard'
import { resolveUptimeTargetDisplay, type TargetMeta } from './useUptimeTargetMeta'

describe('resolveUptimeTargetDisplay', () => {
	const metaMap = new Map<string, TargetMeta>([
		['target-1', { label: 'PC-CAJA-01', detailId: 'dev-100' }]
	])

	it('prioritizes explicit targetLabel, targetName, and name over meta label', () => {
		expect(
			resolveUptimeTargetDisplay(
				{
					targetId: 'target-1',
					targetLabel: 'Etiqueta API',
					targetName: 'Nombre API',
					name: 'Fallback Name'
				},
				metaMap
			)
		).toEqual({ displayLabel: 'Etiqueta API', detailId: 'dev-100' })

		expect(
			resolveUptimeTargetDisplay(
				{
					targetId: 'target-1',
					targetName: 'Nombre API',
					name: 'Fallback Name'
				},
				metaMap
			)
		).toEqual({ displayLabel: 'Nombre API', detailId: 'dev-100' })

		expect(
			resolveUptimeTargetDisplay({ targetId: 'target-1', name: 'Fallback Name' }, metaMap)
		).toEqual({ displayLabel: 'Fallback Name', detailId: 'dev-100' })
	})

	it('falls back to meta label and then raw targetId', () => {
		expect(resolveUptimeTargetDisplay({ targetId: 'target-1' }, metaMap)).toEqual({
			displayLabel: 'PC-CAJA-01',
			detailId: 'dev-100'
		})

		expect(resolveUptimeTargetDisplay({ targetId: 'unknown-id' }, metaMap)).toEqual({
			displayLabel: 'unknown-id',
			detailId: 'unknown-id'
		})
	})
})

describe('formatDurationSeconds', () => {
	it('returns 0s for zero, negative, or non-finite values', () => {
		expect(formatDurationSeconds(0)).toBe('0s')
		expect(formatDurationSeconds(-12)).toBe('0s')
		expect(formatDurationSeconds(Number.NaN)).toBe('0s')
		expect(formatDurationSeconds(Number.POSITIVE_INFINITY)).toBe('0s')
	})

	it('formats seconds, minutes, hours, and days', () => {
		expect(formatDurationSeconds(45)).toBe('45s')
		expect(formatDurationSeconds(125)).toBe('2m 5s')
		expect(formatDurationSeconds(3780)).toBe('1h 3m')
		expect(formatDurationSeconds(90000)).toBe('1d 1h')
	})
})
