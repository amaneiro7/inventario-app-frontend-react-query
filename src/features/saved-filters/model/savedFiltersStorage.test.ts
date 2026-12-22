import { beforeEach, describe, expect, it } from 'vitest'
import {
	buildSavedViewUrl,
	deleteSavedFilterView,
	extractActiveFilters,
	readAllSavedFilterViews,
	readSavedFilterViews,
	saveFilterView
} from './savedFiltersStorage'

describe('savedFiltersStorage', () => {
	beforeEach(() => {
		const store = new Map<string, string>()
		Object.defineProperty(globalThis, 'localStorage', {
			value: {
				getItem: (key: string) => store.get(key) ?? null,
				setItem: (key: string, value: string) => {
					store.set(key, value)
				},
				removeItem: (key: string) => {
					store.delete(key)
				}
			},
			configurable: true
		})
	})

	it('extrae filtros activos ignorando paginación y valores vacíos', () => {
		expect(
			extractActiveFilters({
				pageNumber: 2,
				pageSize: 25,
				orderBy: 'serial',
				serial: 'ABC123',
				categoryId: '',
				activo: undefined,
				statusId: '1'
			})
		).toEqual({
			serial: 'ABC123',
			statusId: '1'
		})
	})

	it('guarda, lee, construye URL y elimina vistas por scope', () => {
		const saved = saveFilterView({
			scope: 'computer',
			routePath: '/list/computer',
			name: 'Equipos Caracas',
			query: { locationId: 'loc-1', statusId: '1', pageNumber: 3 }
		})

		expect(saved).toHaveLength(1)
		expect(readSavedFilterViews('computer')).toHaveLength(1)
		expect(readAllSavedFilterViews()).toHaveLength(1)
		expect(buildSavedViewUrl('/list/computer', saved[0].filters)).toBe(
			'/list/computer?locationId=loc-1&statusId=1'
		)

		const remaining = deleteSavedFilterView('computer', saved[0].id)
		expect(remaining).toHaveLength(0)
	})
})
