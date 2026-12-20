import { describe, expect, it } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	CATALOG_TABS,
	buildEditCatalogPath,
	buildEditCatalogState,
	formatCatalogDate,
	getPermittedCatalogTabs,
	resolveActiveCatalogTab
} from './catalogConfig'

describe('catalogConfig', () => {
	it('expone las 7 pestañas de catálogos con claves de estado y rutas únicas', () => {
		expect(CATALOG_TABS).toHaveLength(7)
		const ids = new Set(CATALOG_TABS.map(tab => tab.id))
		const addPaths = new Set(CATALOG_TABS.map(tab => tab.addPath))
		expect(ids.size).toBe(7)
		expect(addPaths.size).toBe(7)
	})

	it('filtra las pestañas según los permisos de listado del usuario', () => {
		const allowed = new Set<string>([
			PERMISSIONS.BRANDS.READ_LIST,
			PERMISSIONS.SITES.READ_LIST
		])
		const permitted = getPermittedCatalogTabs(permission =>
			Boolean(permission && allowed.has(permission))
		)

		expect(permitted.map(tab => tab.id)).toEqual(['brand', 'site'])
	})

	it('resuelve la pestaña solicitada o hace fallback a la primera permitida', () => {
		const permitted = CATALOG_TABS.slice(2, 4) // cargo, unidad

		expect(resolveActiveCatalogTab('unidad', permitted)?.id).toBe('unidad')
		expect(resolveActiveCatalogTab('  CARGO ', permitted)?.id).toBe('cargo')
		expect(resolveActiveCatalogTab('brand', permitted)?.id).toBe('cargo')
		expect(resolveActiveCatalogTab(null, permitted)?.id).toBe('cargo')
		expect(resolveActiveCatalogTab('brand', [])).toBeNull()
	})

	it('construye la ruta de edición y el state esperado por cada formulario', () => {
		expect(buildEditCatalogPath('/form/unidad/edit', 'u-1/2')).toBe('/form/unidad/edit/u-1%2F2')
		expect(buildEditCatalogState('Unidad', { id: 'u-1', name: 'TI' })).toEqual({
			Unidad: { id: 'u-1', name: 'TI' }
		})
		expect(buildEditCatalogState('ISPLink', { id: 'isp-1', name: 'Cantv' })).toEqual({
			ISPLink: { id: 'isp-1', name: 'Cantv' }
		})
	})

	it('formatea fechas válidas y devuelve guion largo para valores vacíos o inválidos', () => {
		expect(formatCatalogDate(undefined)).toBe('—')
		expect(formatCatalogDate('')).toBe('—')
		expect(formatCatalogDate('not-a-date')).toBe('—')
		expect(formatCatalogDate('2026-06-15T12:00:00.000Z')).not.toBe('—')
	})
})
