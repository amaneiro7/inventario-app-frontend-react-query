import { describe, expect, it } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	canAccessNavItem,
	findActiveGlpiGroupId,
	findActiveNavTitle,
	glpiNavigationGroups,
	isNavPathActive,
	stripQueryFromPath
} from './navigation'

describe('navigation helpers (GLPI)', () => {
	it('elimina query strings al comparar rutas', () => {
		expect(stripQueryFromPath('/list/usuarios?isStillWorking=true')).toBe('/list/usuarios')
		expect(stripQueryFromPath('/list/computer')).toBe('/list/computer')
	})

	it('marca rutas activas con exactitud y sin falsos positivos en inicio', () => {
		expect(isNavPathActive('/', '/')).toBe(true)
		expect(isNavPathActive('/list/computer', '/')).toBe(false)
		expect(isNavPathActive('/list/usuarios', '/list/usuarios?isStillWorking=true')).toBe(true)
		expect(isNavPathActive('/list/computer/edit/1', '/list/computer')).toBe(true)
		expect(isNavPathActive('/list/computers', '/list/computer')).toBe(false)
		expect(isNavPathActive('/form', '/form', true)).toBe(true)
		expect(isNavPathActive('/form/device/add', '/form', true)).toBe(false)
		expect(isNavPathActive('/form/device/add', '/form/device/add')).toBe(true)
	})

	it('resuelve el grupo y título activo del módulo GLPI', () => {
		expect(findActiveGlpiGroupId('/list/computer', glpiNavigationGroups)).toBe('assets')
		expect(findActiveGlpiGroupId('/explorer/locations', glpiNavigationGroups)).toBe('assets')
		expect(findActiveGlpiGroupId('/organization', glpiNavigationGroups)).toBe('organization')
		expect(findActiveGlpiGroupId('/todos', glpiNavigationGroups)).toBe('support')
		expect(findActiveGlpiGroupId('/monitoring/location', glpiNavigationGroups)).toBe('monitoring')
		expect(findActiveGlpiGroupId('/settings', glpiNavigationGroups)).toBe('admin')
		expect(findActiveGlpiGroupId('/', glpiNavigationGroups)).toBeNull()

		expect(findActiveNavTitle('/', glpiNavigationGroups)).toBe('Inicio')
		expect(findActiveNavTitle('/list/computer', glpiNavigationGroups)).toBe(
			'Equipos de Computación'
		)
		expect(findActiveNavTitle('/explorer/locations', glpiNavigationGroups)).toBe(
			'Explorador por Ubicaciones'
		)
		expect(findActiveNavTitle('/organization', glpiNavigationGroups)).toBe(
			'Organigrama Empresarial'
		)
		expect(findActiveNavTitle('/todos', glpiNavigationGroups)).toBe('Tareas y Pendientes')
		expect(findActiveNavTitle('/profile', glpiNavigationGroups)).toBe('Mi Perfil')
		expect(findActiveNavTitle('/device/123', glpiNavigationGroups)).toBe(
			'Detalle de Dispositivo'
		)
		expect(findActiveNavTitle('/employee/456', glpiNavigationGroups)).toBe(
			'Detalle de Empleado'
		)
		expect(findActiveNavTitle('/location/789', glpiNavigationGroups)).toBe(
			'Detalle de Ubicación'
		)
	})

	it('oculta Formatos de Soporte, Catálogos y Formularios a usuarios básicos de portal', () => {
		const portalPermissions = new Set<string>([
			PERMISSIONS.TICKETS.READ_OWN,
			PERMISSIONS.TICKETS.CREATE,
			PERMISSIONS.TICKET_CATALOG.READ_PORTAL
		])
		const allNavItems = glpiNavigationGroups.flatMap(group => group.navs)
		const findItem = (path: string) => {
			const item = allNavItems.find(nav => nav.path === path)
			expect(item).toBeDefined()
			return item!
		}

		const hasPortalPerm = (perm?: string) => Boolean(perm && portalPermissions.has(perm))

		expect(canAccessNavItem(findItem('/support-formats'), hasPortalPerm)).toBe(false)
		expect(canAccessNavItem(findItem('/list/catalogs'), hasPortalPerm)).toBe(false)
		expect(canAccessNavItem(findItem('/form'), hasPortalPerm)).toBe(false)

		expect(
			canAccessNavItem(
				findItem('/list/catalogs'),
				perm => perm === PERMISSIONS.BRANDS.READ_LIST
			)
		).toBe(true)
		expect(
			canAccessNavItem(findItem('/form'), perm => perm === PERMISSIONS.DEVICES.CREATE)
		).toBe(true)
		expect(
			canAccessNavItem(
				findItem('/support-formats'),
				perm => perm === PERMISSIONS.DEVICES.READ_LIST
			)
		).toBe(true)
	})
})
