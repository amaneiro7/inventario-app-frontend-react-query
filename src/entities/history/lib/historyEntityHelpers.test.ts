import { describe, expect, it } from 'vitest'
import { type HistoryDto } from '../domain/dto/History.dto'
import { HistoryActionTypes } from '../domain/value-object/HistoryAction'
import {
	resolveHistoryEntitySummary,
	resolveHistoryEntityTypeLabel,
	resolveHistoryUserName
} from './historyEntityHelpers'

function makeHistory(overrides: Partial<HistoryDto> = {}): HistoryDto {
	return {
		id: 'hist-1',
		entityType: 'DEVICE',
		entityId: 'dev-1',
		deviceId: null,
		userId: null,
		employeeId: null,
		action: HistoryActionTypes.CREATE,
		oldData: {},
		newData: {},
		device: null,
		user: null,
		employee: null,
		createdAt: '2026-06-15T12:00:00.000Z',
		updatedAt: '2026-06-15T12:00:00.000Z',
		...overrides
	}
}

describe('historyEntityHelpers', () => {
	it('resuelve el autor con fallback seguro a Sistema cuando user es null', () => {
		expect(resolveHistoryUserName(makeHistory({ user: null }))).toBe('Sistema')
		expect(
			resolveHistoryUserName(
				makeHistory({
					user: {
						userName: 'jdoe',
						employee: { name: 'Juan', lastName: 'Pérez', userName: 'jdoe' }
					} as HistoryDto['user']
				})
			)
		).toBe('Juan Pérez')
	})

	it('traduce los tipos de entidad polimórficos y tolera entradas sin entityType', () => {
		expect(resolveHistoryEntityTypeLabel('SOFTWARE')).toBe('Software')
		expect(resolveHistoryEntityTypeLabel('MANUAL')).toBe('Manual')
		expect(resolveHistoryEntityTypeLabel('KNOWN_ERROR')).toBe('Error Conocido')
		expect(resolveHistoryEntityTypeLabel(undefined, true)).toBe('Dispositivo')
		expect(resolveHistoryEntityTypeLabel(undefined, false)).toBe('Registro')
	})

	it('construye resumen sin crashear cuando device es null en entidades polimórficas', () => {
		const softwareSummary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'SOFTWARE',
				entityId: 'soft-42',
				device: null,
				newData: { name: 'LibreOffice 25' }
			})
		)
		expect(softwareSummary.typeLabel).toBe('Software')
		expect(softwareSummary.targetLabel).toBe('LibreOffice 25')
		expect(softwareSummary.editUrl).toBeUndefined()

		const employeeSummary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'EMPLOYEE',
				entityId: 'emp-9',
				employeeId: 'emp-9',
				device: null,
				employee: { name: 'María', lastName: 'López', userName: 'mlopez' } as HistoryDto['employee']
			})
		)
		expect(employeeSummary.targetLabel).toBe('María López')
		expect(employeeSummary.detailUrl).toBe('/employee/emp-9')
	})
})
