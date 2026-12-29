import { describe, expect, it } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	buildNavigationCommands,
	filterNavigationCommands,
	normalizeSearchText
} from './commandCatalog'

describe('commandCatalog', () => {
	it('normaliza acentos y mayúsculas', () => {
		expect(normalizeSearchText('  Instalación de Equipos  ')).toBe('instalacion de equipos')
		expect(normalizeSearchText('Gestión de Envío')).toBe('gestion de envio')
	})

	it('filtra comandos por permisos y deduplica rutas', () => {
		const restricted = buildNavigationCommands(perm => perm === PERMISSIONS.DEVICES.READ_LIST)
		const paths = restricted.map(item => item.path)

		expect(paths).toContain('/')
		expect(paths).toContain('/support-formats')
		expect(paths).toContain('/list/computer')
		expect(paths).not.toContain('/settings')
		expect(paths).not.toContain('/user-management')
		expect(paths).not.toContain('/form/device/add')
		expect(new Set(paths).size).toBe(paths.length)
	})

	it('encuentra rutas por sinónimos/acentos y prioriza coincidencias directas en título', () => {
		const all = buildNavigationCommands(() => true)

		const capacityMatches = filterNavigationCommands(all, 'capacidad')
		expect(capacityMatches.some(item => item.path === '/support-formats')).toBe(true)

		const signatureMatches = filterNavigationCommands(all, 'firma')
		expect(signatureMatches[0].path).toBe('/employee-signature')

		const shipmentMatches = filterNavigationCommands(all, 'envio')
		expect(shipmentMatches.some(item => item.path === '/list/shipment')).toBe(true)
		expect(shipmentMatches.some(item => item.path === '/form/shipment/add')).toBe(true)

		// Ranking: título directo "Lista de Envíos" o coincidencia exacta debe salir antes que descripciones
		const inicioMatches = filterNavigationCommands(all, 'inicio')
		expect(inicioMatches[0].path).toBe('/')
	})

	it('oculta comandos internos a usuarios con solo permisos básicos de tickets', () => {
		const portalOnly = buildNavigationCommands(perm => perm === PERMISSIONS.TICKETS.READ_OWN)
		const paths = portalOnly.map(item => item.path)

		expect(paths).not.toContain('/support-formats')
		expect(paths).not.toContain('/list/catalogs')
		expect(paths).not.toContain('/form')
	})
})
