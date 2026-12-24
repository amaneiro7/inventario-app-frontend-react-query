import { describe, expect, it } from 'vitest'
import { type UnidadDto } from '@/entities/employee/unidad/domain/dto/Unidad.dto'
import {
	canUseTeamTodoVisibility,
	collectUnidadSubtreeIds,
	filterDevicesByAllowedCategories,
	filterUnidadesForTodoScope,
	filterUsersForTodoScope,
	type TodoAssignableUser
} from './todoScope'

function makeUnidad(id: string, parentId: string | null, name = id): UnidadDto {
	return {
		id,
		name,
		level: 1,
		centroDeCosto: '000',
		codigoInterno: id,
		isUnitActive: true,
		parentId,
		full_chain: null,
		cargos: [],
		updatedAt: '2026-01-01T00:00:00.000Z'
	}
}

function makeUser(
	id: string,
	userName: string,
	unidadId: string | null
): TodoAssignableUser & { userName: string } {
	return {
		id,
		userName,
		employee: { unidadId }
	}
}

describe('todoScope helpers', () => {
	const unidades: UnidadDto[] = [
		makeUnidad('vp-ti', null, 'VP Tecnología'),
		makeUnidad('coord-soporte', 'vp-ti', 'Coordinación Soporte Técnico'),
		makeUnidad('sub-regional', 'coord-soporte', 'Soporte Regional'),
		makeUnidad('coord-redes', 'vp-ti', 'Coordinación Redes')
	]

	it('recolecta solo la unidad actual y sus descendientes directos e indirectos', () => {
		const subtree = collectUnidadSubtreeIds(unidades, 'coord-soporte')
		expect(Array.from(subtree).sort()).toEqual(['coord-soporte', 'sub-regional'])
		expect(subtree.has('vp-ti')).toBe(false)
		expect(subtree.has('coord-redes')).toBe(false)
	})

	it('protege contra ciclos y retorna vacío sin unidad', () => {
		const cyclic = [
			makeUnidad('u-1', 'u-2'),
			makeUnidad('u-2', 'u-1')
		]
		expect(Array.from(collectUnidadSubtreeIds(cyclic, 'u-1')).sort()).toEqual(['u-1', 'u-2'])
		expect(collectUnidadSubtreeIds(unidades, null).size).toBe(0)
	})

	it('filtra unidades y usuarios según rol Admin o subárbol directo', () => {
		const users = [
			makeUser('u-coord', 'coord', 'coord-soporte'),
			makeUser('u-sub', 'tec.regional', 'sub-regional'),
			makeUser('u-other', 'tec.redes', 'coord-redes'),
			makeUser('u-self-nouni', 'self', null)
		]

		expect(filterUnidadesForTodoScope(unidades, { isAdmin: true, userUnidadId: null })).toHaveLength(4)
		expect(
			filterUnidadesForTodoScope(unidades, { isAdmin: false, userUnidadId: 'coord-soporte' }).map(
				u => u.id
			)
		).toEqual(['coord-soporte', 'sub-regional'])
		expect(
			filterUnidadesForTodoScope(unidades, { isAdmin: false, userUnidadId: null })
		).toEqual([])

		const allowedIds = collectUnidadSubtreeIds(unidades, 'coord-soporte')
		expect(
			filterUsersForTodoScope(users, {
				isAdmin: false,
				currentUserId: 'u-self-nouni',
				allowedUnidadIds: allowedIds
			}).map(u => u.id)
		).toEqual(['u-coord', 'u-sub', 'u-self-nouni'])

		expect(
			filterUsersForTodoScope(users, {
				isAdmin: true,
				currentUserId: 'u-coord',
				allowedUnidadIds: new Set()
			})
		).toHaveLength(4)
	})

	it('valida visibilidad equipo sin unidad y filtrado ABAC de dispositivos', () => {
		expect(canUseTeamTodoVisibility({ isAdmin: true, userUnidadId: null })).toBe(true)
		expect(canUseTeamTodoVisibility({ isAdmin: false, userUnidadId: null })).toBe(false)
		expect(canUseTeamTodoVisibility({ isAdmin: false, userUnidadId: 'coord-soporte' })).toBe(true)

		const devices = [
			{ id: 'd1', categoryId: 'cat-laptop' },
			{ id: 'd2', categoryId: 'cat-printer' }
		]
		expect(filterDevicesByAllowedCategories(devices, null)).toHaveLength(2)
		expect(filterDevicesByAllowedCategories(devices, ['cat-laptop']).map(d => d.id)).toEqual([
			'd1'
		])
	})
})
