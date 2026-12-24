import { describe, expect, it } from 'vitest'
import { type UnidadDto } from '@/entities/employee/unidad/domain/dto/Unidad.dto'
import { buildOrgTree } from './buildOrgTree'

const makeUnit = (overrides: {
	id: string
	name: string
	level: number
	parentId?: string | null
	codigoInterno?: string
	centroDeCosto?: string
	isUnitActive?: boolean
	cargos?: { id: string; name: string }[]
}): UnidadDto =>
	({
		id: overrides.id,
		name: overrides.name,
		level: overrides.level,
		parentId: overrides.parentId ?? null,
		codigoInterno: overrides.codigoInterno ?? `COD-${overrides.id}`,
		centroDeCosto: overrides.centroDeCosto ?? `CC-${overrides.id}`,
		isUnitActive: overrides.isUnitActive ?? true,
		cargos: (overrides.cargos ?? []) as UnidadDto['cargos'],
		full_chain: { levels: [overrides.name], text: overrides.name },
		updatedAt: ''
	}) as UnidadDto

describe('buildOrgTree', () => {
	const units: UnidadDto[] = [
		makeUnit({ id: 'u-1', name: 'Presidencia Ejecutiva', level: 1 }),
		makeUnit({
			id: 'u-2',
			name: 'VP Tecnología',
			level: 3,
			parentId: 'u-1',
			cargos: [{ id: 'c-1', name: 'Vicepresidente' }]
		}),
		makeUnit({
			id: 'u-3',
			name: 'Gerencia de Soporte',
			level: 4,
			parentId: 'u-2',
			cargos: [{ id: 'c-2', name: 'Analista de Soporte' }]
		}),
		makeUnit({
			id: 'u-4',
			name: 'Unidad Antigua',
			level: 5,
			parentId: 'u-3',
			isUnitActive: false
		})
	]

	it('construye la jerarquía por parentId y calcula descendientes y etiquetas de nivel', () => {
		const result = buildOrgTree(units)

		expect(result.totalUnits).toBe(4)
		expect(result.activeUnits).toBe(3)
		expect(result.roots).toHaveLength(1)

		const root = result.roots[0]
		expect(root.levelLabel).toBe('Directiva')
		expect(root.descendantCount).toBe(3)

		const vp = result.nodeById.get('u-2')
		expect(vp?.levelLabel).toBe('VP')
		expect(vp?.children[0]?.name).toBe('Gerencia de Soporte')
	})

	it('filtra unidades inactivas cuando onlyActive es true y busca por cargo', () => {
		const activeOnly = buildOrgTree(units, { onlyActive: true })
		expect(activeOnly.nodeById.has('u-4')).toBe(false)
		expect(activeOnly.nodeById.has('u-3')).toBe(true)

		const searchByCargo = buildOrgTree(units, {
			searchTerm: 'Analista de Soporte',
			onlyActive: true
		})
		expect(searchByCargo.nodeById.has('u-3')).toBe(true)
		expect(searchByCargo.autoExpandIds).toContain('u-1')
		expect(searchByCargo.autoExpandIds).toContain('u-2')
	})
})
