import { describe, expect, it } from 'vitest'
import type { DeviceImportApplyDto } from '@/entities/deviceImport/domain/deviceImport.types'
import {
	buildReportTsv,
	filterAppliedRows,
	filterPendingRows,
	resolveDefaultReportTab
} from './importReportHelpers'

const baseApplyResult: DeviceImportApplyDto = {
	sheetName: 'Equipos',
	persistedAliasesCount: 2,
	summary: {
		totalEvaluated: 3,
		created: 1,
		updated: 1,
		skippedUnchanged: 0,
		skippedNeedsReview: 1,
		failed: 0
	},
	failed: [],
	applied: [
		{
			rowNumber: 2,
			action: 'CREATE',
			serial: 'ABC123',
			computerName: 'PC-CCS-01',
			ipAddress: '10.0.0.10',
			ubicacion: 'Sede Principal',
			diffs: [],
			warnings: []
		}
	],
	pendingReview: [
		{
			rowNumber: 4,
			serial: 'To Be Filled',
			computerName: 'PC-GEN-02',
			ipAddress: '10.0.0.20',
			ubicacion: 'Agencia 01',
			reasons: ['Serial genérico'],
			warnings: []
		}
	],
	unresolvedDependencies: []
}

describe('importReportHelpers', () => {
	it('prioritizes failed, applied, pendingReview, then unresolvedDependencies as default tab', () => {
		expect(resolveDefaultReportTab(baseApplyResult)).toBe('applied')
		expect(
			resolveDefaultReportTab({
				...baseApplyResult,
				failed: [
					{ rowNumber: 5, action: 'CREATE', serial: 'X', computerName: 'Y', error: 'Err' }
				]
			})
		).toBe('failed')
		expect(
			resolveDefaultReportTab({
				...baseApplyResult,
				applied: []
			})
		).toBe('pendingReview')
	})

	it('filters applied and pending rows by serial, hostname, location, or reason', () => {
		expect(filterAppliedRows(baseApplyResult.applied ?? [], 'ccs-01')).toHaveLength(1)
		expect(filterAppliedRows(baseApplyResult.applied ?? [], 'inexistente')).toHaveLength(0)

		expect(filterPendingRows(baseApplyResult.pendingReview ?? [], 'genérico')).toHaveLength(1)
		expect(filterPendingRows(baseApplyResult.pendingReview ?? [], 'otro')).toHaveLength(0)
	})

	it('builds TSV output with headers and returns null when tab has no rows', () => {
		const tsv = buildReportTsv('applied', baseApplyResult)
		expect(tsv).toContain('Fila\tAcción\tEquipo\tSerial')
		expect(tsv).toContain('2\tCREATE\tPC-CCS-01\tABC123')
		expect(buildReportTsv('failed', baseApplyResult)).toBeNull()
	})
})
