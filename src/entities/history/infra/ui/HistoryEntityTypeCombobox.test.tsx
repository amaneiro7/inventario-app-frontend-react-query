import { describe, expect, it } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { getAllowedHistoryEntityTypeOptions } from './HistoryEntityTypeCombobox'

describe('getAllowedHistoryEntityTypeOptions', () => {
	it('muestra únicamente los tipos de entidad permitidos para usuarios sin rol Admin', () => {
		const options = getAllowedHistoryEntityTypeOptions({
			isAdmin: false,
			hasPermission: permission =>
				permission === PERMISSIONS.DEVICES.READ_LIST ||
				permission === PERMISSIONS.SOFTWARE.READ
		})

		expect(options.map(option => option.id)).toEqual(['all', 'DEVICE', 'SOFTWARE'])
	})

	it('incluye todos los tipos de entidad cuando el usuario tiene rol Admin', () => {
		const options = getAllowedHistoryEntityTypeOptions({
			isAdmin: true,
			hasPermission: () => false
		})

		expect(options[0]).toEqual({ id: 'all', name: 'Todos' })
		expect(options.map(option => option.id)).toEqual(
			expect.arrayContaining([
				'DEVICE',
				'EMPLOYEE',
				'USER',
				'SOFTWARE',
				'SOFTWARE_LICENSE',
				'SOFTWARE_ASSIGNMENT',
				'SOFTWARE_PROFILE',
				'TODO',
				'MANUAL',
				'KNOWN_ERROR',
				'SHIPMENT',
				'ACCESS_POLICY',
				'PERMISSION_GROUP',
				'OPERATING_SYSTEM'
			])
		)
	})
})
