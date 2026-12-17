import { describe, expect, it } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { hasRequiredPermission } from '../lib/hasRequiredPermission'

describe('hasRequiredPermission', () => {
	it('concede acceso si no se requiere un permiso (undefined o null)', () => {
		expect(hasRequiredPermission(undefined, undefined)).toBe(true)
		expect(hasRequiredPermission([], null)).toBe(true)
	})

	it('deniega acceso si los permisos aún no cargaron o están vacíos', () => {
		expect(hasRequiredPermission(undefined, PERMISSIONS.DEVICES.READ_LIST)).toBe(false)
		expect(hasRequiredPermission([], PERMISSIONS.DEVICES.READ_LIST)).toBe(false)
	})

	it('retorna true únicamente cuando el permiso requerido está incluido', () => {
		const userPermissions = [PERMISSIONS.DEVICES.READ_LIST, PERMISSIONS.EMPLOYEES.CREATE]

		expect(hasRequiredPermission(userPermissions, PERMISSIONS.DEVICES.READ_LIST)).toBe(true)
		expect(hasRequiredPermission(userPermissions, PERMISSIONS.EMPLOYEES.CREATE)).toBe(true)
		expect(hasRequiredPermission(userPermissions, PERMISSIONS.DEVICES.DELETE)).toBe(false)
	})
})
