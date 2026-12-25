import { describe, expect, it } from 'vitest'
import { initialKnownErrorState, knownErrorFormReducer } from './knownErrorFormReducer'

describe('knownErrorFormReducer', () => {
	it('valida código, síntomas, resolución y ocurrencias en vivo', () => {
		let state = knownErrorFormReducer(initialKnownErrorState, {
			type: 'code',
			payload: { value: 'a' }
		})
		expect(state.errors.code).toMatch(/entre 2 y 50/i)

		state = knownErrorFormReducer(state, {
			type: 'symptoms',
			payload: { value: '1234' }
		})
		expect(state.errors.symptoms).toMatch(/al menos 5/i)

		state = knownErrorFormReducer(state, {
			type: 'resolutionSteps',
			payload: { value: 'Reiniciar servicio VPN' }
		})
		expect(state.errors.resolutionSteps).toBe('')

		state = knownErrorFormReducer(state, {
			type: 'occurrenceCount',
			payload: { value: '-2' }
		})
		expect(state.errors.occurrenceCount).toMatch(/mayor o igual a 0/i)
	})

	it('actualiza alcance opcional', () => {
		const state = knownErrorFormReducer(initialKnownErrorState, {
			type: 'scope',
			payload: {
				value: {
					categoryIds: ['cat-1'],
					modelIds: [],
					softwareIds: ['sw-1'],
					operatingSystemFamilyIds: ['1']
				}
			}
		})
		expect(state.formData.categoryIds).toEqual(['cat-1'])
		expect(state.formData.softwareIds).toEqual(['sw-1'])
		expect(state.formData.operatingSystemFamilyIds).toEqual(['1'])
	})
})
