import { describe, expect, it } from 'vitest'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import {
	buildDetailPath,
	formatDetailDateTime,
	resolveDeviceDisplayTitle,
	resolveDeviceStatusBadgeVariant,
	resolveEmployeeDisplayName,
	resolveHistoryAuthor,
	sortHistoryEntries
} from './detailFormatters'

describe('detailFormatters', () => {
	it('construye rutas de detalle codificando el id', () => {
		expect(buildDetailPath('device', 'dev-1')).toBe('/device/dev-1')
		expect(buildDetailPath('employee', 'emp/2')).toBe('/employee/emp%2F2')
		expect(buildDetailPath('location', 'loc-3')).toBe('/location/loc-3')
	})

	it('resuelve el título del dispositivo priorizando computerName y luego serial', () => {
		const withComputer = {
			id: '1',
			serial: 'SN-1',
			category: { name: 'Laptops' },
			computer: { computerName: 'PC-ADMIN-01' }
		} as unknown as DeviceDto
		expect(resolveDeviceDisplayTitle(withComputer)).toBe('PC-ADMIN-01')

		const withSerial = {
			id: '2',
			serial: 'SN-2',
			category: { name: 'Monitores' },
			computer: null
		} as unknown as DeviceDto
		expect(resolveDeviceDisplayTitle(withSerial)).toBe('Monitores · SN-2')
	})

	it('mapea estatus de dispositivos a variantes semánticas de Badge', () => {
		expect(resolveDeviceStatusBadgeVariant(StatusOptions.INUSE)).toBe('success-soft')
		expect(resolveDeviceStatusBadgeVariant(StatusOptions.DISPONIBLE)).toBe('info-soft')
		expect(resolveDeviceStatusBadgeVariant(StatusOptions.PRESTAMO)).toBe('warning-soft')
		expect(resolveDeviceStatusBadgeVariant(StatusOptions.DESINCORPORADO)).toBe('danger-soft')
		expect(resolveDeviceStatusBadgeVariant(StatusOptions.INALMACEN)).toBe('neutral')
	})

	it('resuelve nombre de empleado y autor de historial con fallbacks seguros', () => {
		const employee = {
			id: 'e1',
			name: 'Andrés',
			lastName: 'Maneiro',
			userName: 'amaneiro'
		} as unknown as EmployeeDto
		expect(resolveEmployeeDisplayName(employee)).toBe('Andrés Maneiro')

		const entry = {
			user: { employee: { name: '', lastName: '', userName: 'admin', email: 'a@b.com' } }
		} as unknown as HistoryDto
		expect(resolveHistoryAuthor(entry)).toBe('admin')
	})

	it('ordena el historial de forma descendente por fecha y formatea fechas de forma segura', () => {
		const items = [
			{ id: '1', updatedAt: '2026-01-01T10:00:00.000Z', createdAt: '2026-01-01T10:00:00.000Z' },
			{ id: '2', updatedAt: '2026-06-15T10:00:00.000Z', createdAt: '2026-06-15T10:00:00.000Z' }
		] as unknown as HistoryDto[]

		expect(sortHistoryEntries(items).map(item => item.id)).toEqual(['2', '1'])
		expect(formatDetailDateTime(undefined)).toBe('—')
		expect(formatDetailDateTime('invalid')).toBe('—')
		expect(formatDetailDateTime('2026-06-15T10:00:00.000Z')).not.toBe('—')
	})
})
