import { describe, expect, it } from 'vitest'
import type { ImportPreviewItemDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { filterPreviewItems, isRowApplicable } from './confirmApplyHelpers'

const sampleItems: ImportPreviewItemDto[] = [
	{
		rowNumber: 2,
		action: 'CREATE',
		matchedBy: null,
		existingDeviceId: null,
		existingVersion: null,
		serial: 'SER-001',
		computerName: 'PC-CCS-01',
		ipAddress: '10.0.0.10',
		ubicacion: 'Caracas',
		usuario: 'jdoe',
		diffs: [],
		warnings: [],
		reasons: []
	},
	{
		rowNumber: 3,
		action: 'UNCHANGED',
		matchedBy: 'serial',
		existingDeviceId: 'dev-3',
		existingVersion: 1,
		serial: 'SER-002',
		computerName: 'PC-VAL-02',
		ipAddress: '10.0.0.11',
		ubicacion: 'Valencia',
		usuario: 'asmith',
		diffs: [],
		warnings: [],
		reasons: []
	},
	{
		rowNumber: 4,
		action: 'NEEDS_REVIEW',
		matchedBy: null,
		existingDeviceId: null,
		existingVersion: null,
		serial: 'GEN',
		computerName: 'PC-GEN-03',
		ipAddress: null,
		ubicacion: 'Maracaibo',
		usuario: null,
		diffs: [],
		warnings: [],
		reasons: ['Serial inválido']
	}
]

describe('confirmApplyHelpers', () => {
	it('identifies CREATE and UPDATE as applicable rows', () => {
		expect(isRowApplicable(sampleItems[0])).toBe(true)
		expect(isRowApplicable(sampleItems[1])).toBe(false)
		expect(isRowApplicable(sampleItems[2])).toBe(false)
	})

	it('filters preview items by action and search term', () => {
		expect(filterPreviewItems(sampleItems, 'ALL', '')).toHaveLength(3)
		expect(filterPreviewItems(sampleItems, 'CREATE', '')).toHaveLength(1)
		expect(filterPreviewItems(sampleItems, 'ALL', 'valencia')).toHaveLength(1)
		expect(filterPreviewItems(sampleItems, 'CREATE', 'valencia')).toHaveLength(0)
	})
})
