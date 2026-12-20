import { describe, expect, it } from 'vitest'
import {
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
	})

	it('resuelve el grupo y título activo del módulo GLPI', () => {
		expect(findActiveGlpiGroupId('/list/computer', glpiNavigationGroups)).toBe('assets')
		expect(findActiveGlpiGroupId('/monitoring/location', glpiNavigationGroups)).toBe('monitoring')
		expect(findActiveGlpiGroupId('/settings', glpiNavigationGroups)).toBe('admin')
		expect(findActiveGlpiGroupId('/', glpiNavigationGroups)).toBeNull()

		expect(findActiveNavTitle('/', glpiNavigationGroups)).toBe('Inicio')
		expect(findActiveNavTitle('/list/computer', glpiNavigationGroups)).toBe(
			'Equipos de Computación'
		)
		expect(findActiveNavTitle('/profile', glpiNavigationGroups)).toBe('Mi Perfil')
	})
})
