import { describe, expect, it } from 'vitest'
import {
	initialSoftwareProfileState,
	softwareProfileFormReducer
} from './softwareProfileFormReducer'

describe('softwareProfileFormReducer', () => {
	it('valida nombre en vivo y permite alternar cargos/categorías', () => {
		let state = softwareProfileFormReducer(initialSoftwareProfileState, {
			type: 'name',
			payload: { value: 'A' }
		})
		expect(state.errors.name).toMatch(/al menos 2 caracteres/i)

		state = softwareProfileFormReducer(state, {
			type: 'name',
			payload: { value: 'Cajero Agencia' }
		})
		expect(state.errors.name).toBe('')

		state = softwareProfileFormReducer(state, {
			type: 'toggleCargo',
			payload: { value: 'cargo-1' }
		})
		expect(state.formData.cargoIds).toEqual(['cargo-1'])

		state = softwareProfileFormReducer(state, {
			type: 'toggleCargo',
			payload: { value: 'cargo-1' }
		})
		expect(state.formData.cargoIds).toEqual([])
	})

	it('gestiona items dinámicos y detecta software duplicado', () => {
		let state = softwareProfileFormReducer(initialSoftwareProfileState, {
			type: 'updateItem',
			payload: { value: { index: 0, patch: { softwareId: 'sw-1' } } }
		})
		expect(state.errors.items).toBe('')

		state = softwareProfileFormReducer(state, {
			type: 'addItem',
			payload: { value: { softwareId: 'sw-1' } }
		})
		expect(state.formData.items).toHaveLength(2)
		expect(state.errors.items).toMatch(/repetir el mismo software/i)

		state = softwareProfileFormReducer(state, {
			type: 'removeItem',
			payload: { value: 1 }
		})
		expect(state.formData.items).toHaveLength(1)
		expect(state.errors.items).toBe('')
	})
})
