import { describe, expect, it } from 'vitest'
import { initialManualState, manualFormReducer } from './manualFormReducer'

describe('manualFormReducer', () => {
	it('valida título, slug, resumen y aplica plantillas de guía', () => {
		let state = manualFormReducer(initialManualState, {
			type: 'title',
			payload: { value: 'AB' }
		})
		expect(state.errors.title).toMatch(/entre 3 y 200/i)

		state = manualFormReducer(state, {
			type: 'slug',
			payload: { value: 'ab' }
		})
		expect(state.errors.slug).toMatch(/entre 3 y 220/i)

		state = manualFormReducer(state, {
			type: 'applyTemplate',
			payload: {
				value: {
					title: 'Guía rápida para soporte',
					summary: 'Checklist operativo',
					content: '# Inicio'
				}
			}
		})
		expect(state.formData.title).toBe('Guía rápida para soporte')
		expect(state.formData.manualType).toBe('USER_GUIDE')
		expect(state.formData.format).toBe('MARKDOWN')
		expect(state.errors.title).toBe('')
	})

	it('desmarca removeFile cuando se selecciona un nuevo PDF', () => {
		let state = manualFormReducer(initialManualState, {
			type: 'removeFile',
			payload: { value: true }
		})
		expect(state.formData.removeFile).toBe(true)

		state = manualFormReducer(state, {
			type: 'selectedFileName',
			payload: { value: 'nuevo.pdf' }
		})
		expect(state.formData.selectedFileName).toBe('nuevo.pdf')
		expect(state.formData.removeFile).toBe(false)
	})
})
