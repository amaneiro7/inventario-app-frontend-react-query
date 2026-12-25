import { describe, expect, it } from 'vitest'
import { Software } from './Software'
import { SoftwareAssignment } from './SoftwareAssignment'
import { SoftwareLicense } from './SoftwareLicense'
import { SoftwareProfile } from './SoftwareProfile'

describe('Software domain entities & value objects', () => {
	it('valida invariantes de Software y deduplica familias de SO', () => {
		const sw = Software.create({
			name: '  7-Zip  ',
			publisher: ' Igor Pavlov ',
			softwareType: 'UTILITY',
			licenseModel: 'OPEN_SOURCE',
			approvalStatus: 'APPROVED',
			officialUrl: 'https://www.7-zip.org',
			description: '  Compresor  ',
			isActive: true,
			compatibleOsFamilies: ['1', '2', '1']
		}).toPrimitives()

		expect(sw).toEqual({
			name: '7-Zip',
			publisher: 'Igor Pavlov',
			softwareType: 'UTILITY',
			licenseModel: 'OPEN_SOURCE',
			approvalStatus: 'APPROVED',
			officialUrl: 'https://www.7-zip.org',
			description: 'Compresor',
			isActive: true,
			compatibleOsFamilies: ['1', '2']
		})

		expect(() =>
			Software.create({
				name: 'A',
				publisher: 'Valid Publisher',
				softwareType: 'UTILITY',
				licenseModel: 'FREEWARE'
			})
		).toThrow(/al menos 2 caracteres/i)

		expect(() =>
			Software.create({
				name: 'Valid App',
				publisher: 'Valid Publisher',
				softwareType: 'UTILITY',
				licenseModel: 'FREEWARE',
				officialUrl: 'ftp://not-http.example'
			})
		).toThrow(/http:\/\//i)
	})

	it('valida invariantes de SoftwareLicense (puestos y fechas)', () => {
		expect(() =>
			SoftwareLicense.create({
				softwareId: 'sw-1',
				totalSeats: 0
			})
		).toThrow(/mayor o igual a 1/i)

		expect(() =>
			SoftwareLicense.create({
				softwareId: 'sw-1',
				totalSeats: 5,
				purchaseDate: '2026-08-01',
				expirationDate: '2026-01-01'
			})
		).toThrow(/fecha de expiración/i)

		expect(
			SoftwareLicense.create({
				softwareId: 'sw-1',
				totalSeats: null,
				contractCode: '  CTR-1  '
			}).toPrimitives()
		).toEqual({
			softwareId: 'sw-1',
			totalSeats: null,
			contractCode: 'CTR-1',
			status: undefined
		})
	})

	it('valida invariantes de SoftwareAssignment', () => {
		expect(() =>
			SoftwareAssignment.create({
				softwareId: 'sw-1',
				deviceId: null,
				employeeId: null
			})
		).toThrow(/dispositivo o un empleado/i)

		expect(
			SoftwareAssignment.create({
				softwareId: 'sw-1',
				deviceId: 'dev-1',
				installedVersion: ' 1.0 '
			}).toPrimitives()
		).toEqual({
			softwareId: 'sw-1',
			softwareLicenseId: null,
			deviceId: 'dev-1',
			employeeId: null,
			installedVersion: '1.0'
		})
	})

	it('valida invariantes de SoftwareProfile (items únicos y version opcional)', () => {
		expect(() =>
			SoftwareProfile.create({
				name: 'Estándar',
				items: []
			})
		).toThrow(/al menos un programa/i)

		expect(() =>
			SoftwareProfile.create({
				name: 'Estándar',
				items: [
					{ softwareId: 'sw-1', isRequired: true },
					{ softwareId: 'sw-1', isRequired: false }
				]
			})
		).toThrow(/repetir el mismo software/i)

		const primitives = SoftwareProfile.create({
			name: '  Estándar Cajero ',
			description: '  Base agencias ',
			isBaseDefault: false,
			isActive: true,
			cargoIds: ['c-1', 'c-1'],
			categoryIds: ['cat-1'],
			version: 4,
			items: [{ softwareId: 'sw-1', defaultLicenseId: '', isRequired: true, notes: '  ok ' }]
		}).toPrimitives(true)

		expect(primitives).toEqual({
			name: 'Estándar Cajero',
			description: 'Base agencias',
			isBaseDefault: false,
			isActive: true,
			cargoIds: ['c-1'],
			categoryIds: ['cat-1'],
			version: 4,
			items: [{ softwareId: 'sw-1', defaultLicenseId: null, isRequired: true, notes: 'ok' }]
		})
	})
})
