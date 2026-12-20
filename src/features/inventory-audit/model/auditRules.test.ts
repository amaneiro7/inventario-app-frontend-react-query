import { describe, expect, it } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import {
	analyzeInventoryConsistency,
	buildAuditCsv,
	filterAuditFindings,
	summarizeAuditFindings
} from './auditRules'

function makeDevice(overrides: Partial<DeviceDto>): DeviceDto {
	return {
		id: 'dev-1',
		serial: 'SN-001',
		activo: 'ACT-001',
		categoryId: CategoryOptions.COMPUTER,
		statusId: StatusOptions.INUSE,
		brandId: 'b-1',
		modelId: 'm-1',
		employeeId: 'emp-1',
		locationId: 'loc-1',
		observation: '',
		stockNumber: '',
		status: { id: StatusOptions.INUSE, name: 'En Uso' },
		category: { id: CategoryOptions.COMPUTER, name: 'Computadoras', mainCategoryId: '1' },
		brand: { id: 'b-1', name: 'Lenovo', categories: [], updatedAt: '' },
		model: { id: 'm-1', name: 'ThinkCentre' },
		employee: {
			id: 'emp-1',
			userName: 'jdoe',
			name: 'Juan',
			lastName: 'Pérez',
			isStillWorking: true
		},
		location: { id: 'loc-1', name: 'Sede Norte' },
		computer: {
			computerName: 'PC-01',
			ipAddress: '10.0.0.20'
		},
		hardDrive: null,
		printer: null,
		history: null,
		createdAt: '',
		updatedAt: '',
		...overrides
	} as unknown as DeviceDto
}

describe('auditRules', () => {
	it('no reporta hallazgos en equipos consistentes', () => {
		const devices = [makeDevice({})]
		expect(analyzeInventoryConsistency({ devices })).toEqual([])
	})

	it('detecta equipos en uso sin empleado y asignados a personal desvinculado', () => {
		const inactiveEmployee = {
			id: 'emp-off',
			userName: 'exuser',
			name: 'María',
			lastName: 'López',
			isStillWorking: false
		} as unknown as EmployeeDto

		const devices = [
			makeDevice({ id: 'd1', serial: 'S1', activo: 'A1', employeeId: '', employee: undefined as never }),
			makeDevice({
				id: 'd2',
				serial: 'S2',
				activo: 'A2',
				employeeId: 'emp-off',
				employee: inactiveEmployee
			})
		]

		const findings = analyzeInventoryConsistency({
			devices,
			inactiveEmployees: [inactiveEmployee]
		})

		expect(findings.map(item => item.ruleId)).toEqual([
			'in_use_without_employee',
			'inactive_employee_with_device'
		])
	})

	it('detecta disponible con usuario, periférico desalineado, PC sin IP y serial duplicado', () => {
		const parent = makeDevice({
			id: 'pc-parent',
			serial: 'SP-1',
			activo: 'AP-1',
			locationId: 'loc-1',
			employeeId: 'emp-1'
		})
		const childMismatch = makeDevice({
			id: 'mon-child',
			serial: 'SM-1',
			activo: 'AM-1',
			categoryId: CategoryOptions.MONITOR,
			category: { id: CategoryOptions.MONITOR, name: 'Monitores', mainCategoryId: '2' } as never,
			parentDeviceId: 'pc-parent',
			locationId: 'loc-other',
			employeeId: 'emp-1',
			computer: null
		})
		const availableAssigned = makeDevice({
			id: 'd-avail',
			serial: 'S-DUP',
			activo: 'A-3',
			statusId: StatusOptions.DISPONIBLE,
			status: { id: StatusOptions.DISPONIBLE, name: 'Disponible' } as never,
			computer: null
		})
		const missingIp = makeDevice({
			id: 'd-noip',
			serial: 's-dup',
			activo: 'A-4',
			computer: { computerName: 'PC-SIN-IP', ipAddress: '' } as never
		})

		const findings = analyzeInventoryConsistency({
			devices: [parent, childMismatch, availableAssigned, missingIp]
		})

		const ruleSet = new Set(findings.map(item => item.ruleId))
		expect(ruleSet).toEqual(
			new Set([
				'child_parent_mismatch',
				'available_or_warehouse_with_employee',
				'computer_without_network_identity',
				'duplicate_identifier'
			])
		)

		const summary = summarizeAuditFindings(findings)
		expect(summary.total).toBe(5)
		expect(summary.high).toBe(2)
		expect(summary.medium).toBe(2)
		expect(summary.low).toBe(1)
	})

	it('filtra hallazgos por severidad/búsqueda y genera CSV seguro', () => {
		const devices = [
			makeDevice({ id: 'd1', serial: '=HYPERLINK("bad")', activo: 'A1', employeeId: '' }),
			makeDevice({
				id: 'd2',
				serial: 'SN-OK',
				activo: 'A2',
				computer: { computerName: 'PC-LOW', ipAddress: '' } as never
			})
		]
		const findings = analyzeInventoryConsistency({ devices })

		const onlyHigh = filterAuditFindings(findings, {
			severity: 'high',
			ruleId: 'all',
			search: 'hyperlink'
		})
		expect(onlyHigh).toHaveLength(1)
		expect(onlyHigh[0]?.deviceId).toBe('d1')

		const csv = buildAuditCsv(onlyHigh)
		expect(csv.startsWith('\uFEFF')).toBe(true)
		expect(csv).toContain(`"'=HYPERLINK(""bad"")"`)
	})
})
