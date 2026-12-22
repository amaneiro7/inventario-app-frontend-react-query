import { describe, expect, it } from 'vitest'
import {
	buildAssignPayload,
	buildLicensePayload,
	buildSoftwarePayload,
	formatIsoDate,
	normalizeListResponse,
	resolveAvailableSeatsLabel,
	validateAssignmentForm,
	validateLicenseForm,
	validateSoftwareForm
} from './software.types'

describe('software.types helpers', () => {
	it('valida y serializa el payload de catálogo de software', () => {
		expect(
			validateSoftwareForm({
				name: 'A',
				publisher: 'Microsoft',
				softwareType: 'OFFICE',
				licenseModel: 'SUBSCRIPTION',
				approvalStatus: 'APPROVED',
				officialUrl: '',
				description: '',
				isActive: true,
				compatibleOsFamilies: []
			})
		).toContain('al menos 2 caracteres')

		expect(
			validateSoftwareForm({
				name: 'LibreOffice',
				publisher: 'The Document Foundation',
				softwareType: 'OFFICE',
				licenseModel: 'OPEN_SOURCE',
				approvalStatus: 'APPROVED',
				officialUrl: 'ftp://invalid-scheme',
				description: '',
				isActive: true,
				compatibleOsFamilies: []
			})
		).toContain('http://')

		const payload = buildSoftwarePayload({
			name: ' LibreOffice ',
			publisher: ' TDF ',
			softwareType: 'OFFICE',
			licenseModel: 'OPEN_SOURCE',
			approvalStatus: 'APPROVED',
			officialUrl: '',
			description: '  Suite ofimática ',
			isActive: true,
			compatibleOsFamilies: ['1', '2', '1']
		})

		expect(payload).toEqual({
			name: 'LibreOffice',
			publisher: 'TDF',
			softwareType: 'OFFICE',
			licenseModel: 'OPEN_SOURCE',
			approvalStatus: 'APPROVED',
			officialUrl: null,
			description: 'Suite ofimática',
			isActive: true,
			compatibleOsFamilies: ['1', '2']
		})
	})

	it('valida y serializa licencias con totalSeats numérico o null y rango de fechas', () => {
		expect(
			validateLicenseForm({
				softwareId: 'sw-1',
				licenseKey: '',
				contractCode: '',
				totalSeats: '0',
				purchaseDate: '2026-01-01',
				expirationDate: '2027-01-01',
				status: 'ACTIVE',
				notes: ''
			})
		).toContain('mayor o igual a 1')

		expect(
			validateLicenseForm({
				softwareId: 'sw-1',
				licenseKey: '',
				contractCode: '',
				totalSeats: '10',
				purchaseDate: '2026-06-01',
				expirationDate: '2026-01-01',
				status: 'ACTIVE',
				notes: ''
			})
		).toContain('fecha de expiración')

		expect(
			buildLicensePayload({
				softwareId: 'sw-1',
				licenseKey: '',
				contractCode: 'CTR-99',
				totalSeats: '',
				purchaseDate: '2026-01-01',
				expirationDate: '',
				status: 'ACTIVE',
				notes: ''
			})
		).toEqual({
			softwareId: 'sw-1',
			contractCode: 'CTR-99',
			totalSeats: null,
			purchaseDate: '2026-01-01',
			status: 'ACTIVE'
		})
	})

	it('valida asignaciones exigiendo dispositivo o empleado y calcula puestos disponibles', () => {
		expect(
			validateAssignmentForm({
				softwareId: 'sw-1',
				softwareLicenseId: '',
				deviceId: '',
				employeeId: '',
				installedVersion: '',
				notes: ''
			})
		).toContain('dispositivo o un empleado')

		expect(
			buildAssignPayload({
				softwareId: 'sw-1',
				softwareLicenseId: '',
				deviceId: 'dev-1',
				employeeId: '',
				installedVersion: '24.8',
				notes: 'Equipo de finanzas'
			})
		).toEqual({
			softwareId: 'sw-1',
			softwareLicenseId: null,
			deviceId: 'dev-1',
			employeeId: null,
			installedVersion: '24.8',
			notes: 'Equipo de finanzas'
		})

		expect(
			resolveAvailableSeatsLabel({
				id: 'lic-1',
				softwareId: 'sw-1',
				status: 'ACTIVE',
				totalSeats: 25,
				usedSeats: 7
			})
		).toBe('18 / 25')
		expect(
			resolveAvailableSeatsLabel({
				id: 'lic-2',
				softwareId: 'sw-1',
				status: 'ACTIVE',
				totalSeats: null
			})
		).toBe('Ilimitados')
	})

	it('normaliza respuestas de listado paginadas o planas y formatea fechas ISO', () => {
		expect(normalizeListResponse([{ id: '1' }])).toEqual({
			data: [{ id: '1' }],
			info: { total: 1, page: 1, totalPage: 1 }
		})
		expect(formatIsoDate('2026-12-20')).toBe('20/12/2026')
		expect(formatIsoDate(null)).toBe('—')
	})
})
