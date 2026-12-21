import { describe, expect, it } from 'vitest'
import { AccessPolicy } from './AccessPolicy'
import {
	accessPolicyFormReducer,
	initialAccessPolicyState
} from '../../infra/reducers/accessPolicyFormReducer'

describe('AccessPolicy ABAC allowedCategoryIds', () => {
	const permGroupUuid = '11111111-1111-4111-8111-111111111111'

	it('mantiene allowedCategoryIds en null cuando no hay restricción o está vacío', () => {
		const unrestricted = AccessPolicy.create({
			name: 'Soporte Global',
			roleId: null,
			cargoId: null,
			unidadId: null,
			permissionGroupIds: [permGroupUuid],
			priority: 10,
			allowedCategoryIds: null
		}).toPrimitives()

		expect(unrestricted.allowedCategoryIds).toBeNull()

		const emptyList = AccessPolicy.create({
			name: 'Soporte Vacío',
			roleId: null,
			cargoId: null,
			unidadId: null,
			permissionGroupIds: [permGroupUuid],
			priority: 10,
			allowedCategoryIds: []
		}).toPrimitives()

		expect(emptyList.allowedCategoryIds).toBeNull()
	})

	it('preserva los IDs de categorías permitidas en la entidad y en el reducer', () => {
		const restricted = AccessPolicy.create({
			name: 'Solo Laptops',
			roleId: null,
			cargoId: null,
			unidadId: null,
			permissionGroupIds: [permGroupUuid],
			priority: 5,
			allowedCategoryIds: ['cat-laptop', 'cat-desktop', 'cat-laptop']
		}).toPrimitives()

		expect(restricted.allowedCategoryIds).toEqual(['cat-laptop', 'cat-desktop'])

		let state = accessPolicyFormReducer(initialAccessPolicyState, {
			type: 'allowedCategoryIds',
			payload: { value: [] }
		})
		expect(state.formData.allowedCategoryIds).toEqual([])

		state = accessPolicyFormReducer(state, {
			type: 'addCategory',
			payload: { value: 'cat-1' }
		})
		state = accessPolicyFormReducer(state, {
			type: 'addCategory',
			payload: { value: 'cat-2' }
		})
		expect(state.formData.allowedCategoryIds).toEqual(['cat-1', 'cat-2'])

		state = accessPolicyFormReducer(state, {
			type: 'removeCategory',
			payload: { value: 'cat-1' }
		})
		expect(state.formData.allowedCategoryIds).toEqual(['cat-2'])
	})
})
