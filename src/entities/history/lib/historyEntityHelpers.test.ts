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

	it('usa targetEntity y deshabilita URLs de navegación cuando exists es false', () => {
		const summary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'ACCESS_POLICY',
				entityId: 'pol-1',
				action: HistoryActionTypes.DELETE,
				targetEntity: {
					id: 'pol-1',
					entityType: 'ACCESS_POLICY',
					label: 'Política Norte',
					sublabel: 'Sólo Laptops',
					exists: false
				}
			})
		)

		expect(summary.targetLabel).toBe('Política Norte')
		expect(summary.subLabel).toBe('Sólo Laptops')
		expect(summary.targetExists).toBe(false)
		expect(summary.editUrl).toBeUndefined()
		expect(summary.detailUrl).toBeUndefined()
	})

	it('resuelve eventos de OPERATING_SYSTEM con targetEntity y ruta de edición', () => {
		const summary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'OPERATING_SYSTEM',
				entityId: '38',
				targetEntity: {
					id: '38',
					entityType: 'OPERATING_SYSTEM',
					label: 'Windows 11 Pro 24H2',
					sublabel: 'Windows',
					exists: true
				}
			})
		)

		expect(summary.typeLabel).toBe('Sistema Operativo')
		expect(summary.targetLabel).toBe('Windows 11 Pro 24H2')
		expect(summary.editUrl).toBe('/form/operating-system/edit/38')
	})

	it('resuelve eventos de TODO y SOFTWARE_PROFILE con enlaces contextuales', () => {
		const todoSummary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'TODO',
				entityId: 'todo-9',
				targetEntity: {
					id: 'todo-9',
					entityType: 'TODO',
					label: 'Actualizar antivirus en cajas',
					exists: true
				}
			})
		)
		expect(todoSummary.typeLabel).toBe('Tarea (To-Do)')
		expect(todoSummary.detailUrl).toBe('/todos')

		const profileSummary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'SOFTWARE_PROFILE',
				entityId: 'prof-2',
				targetEntity: {
					id: 'prof-2',
					entityType: 'SOFTWARE_PROFILE',
					label: 'Perfil Estándar Cajero',
					exists: true
				}
			})
		)
		expect(profileSummary.typeLabel).toBe('Perfil de Software')
		expect(profileSummary.editUrl).toBe('/form/software-profile/edit/prof-2')
		expect(profileSummary.detailUrl).toBe('/software?tab=profiles')

		const manualSummary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'MANUAL',
				entityId: 'man-7',
				targetEntity: {
					id: 'man-7',
					entityType: 'MANUAL',
					label: 'Manual VPN',
					exists: true
				}
			})
		)
		expect(manualSummary.editUrl).toBe('/form/manual/edit/man-7')
		expect(manualSummary.detailUrl).toBe('/knowledge-base?tab=manuals')

		const knownErrorSummary = resolveHistoryEntitySummary(
			makeHistory({
				entityType: 'KNOWN_ERROR',
				entityId: 'ke-3',
				targetEntity: {
					id: 'ke-3',
					entityType: 'KNOWN_ERROR',
					label: 'ERR-VPN-01',
					exists: true
				}
			})
		)
		expect(knownErrorSummary.editUrl).toBe('/form/known-error/edit/ke-3')
		expect(knownErrorSummary.detailUrl).toBe('/knowledge-base?tab=known-errors')
	})
})
