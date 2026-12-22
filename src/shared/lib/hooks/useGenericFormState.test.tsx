import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type InitialFormState, useGenericFormState } from './useGenericFormState'

interface SampleData {
	id: string
	name: string
}

type SampleAction =
	| { type: 'init' | 'reset'; payload: { formData: SampleData } }
	| { type: 'name'; payload: { value: string } }

const emptyInitialState: InitialFormState<
	SampleData,
	{ name: string },
	{ name: boolean },
	{ name: boolean }
> = {
	formData: { id: '', name: '' },
	errors: { name: '' },
	required: { name: true },
	disabled: { name: false }
}

function sampleReducer(state: typeof emptyInitialState, action: SampleAction) {
	switch (action.type) {
		case 'init':
		case 'reset':
			return {
				...state,
				formData: { ...action.payload.formData },
				errors: { name: '' }
			}
		case 'name':
			return {
				...state,
				formData: { ...state.formData, name: action.payload.value }
			}
		default:
			return state
	}
}

describe('useGenericFormState', () => {
	it('restaura el registro cargado (initialData) y no el estado en blanco tras carga asíncrona', () => {
		const { result, rerender } = renderHook(
			({ initialData }: { initialData: SampleData }) =>
				useGenericFormState({
					initialState: emptyInitialState,
					reducer: sampleReducer,
					initialData
				}),
			{
				initialProps: { initialData: { id: '', name: '' } }
			}
		)

		const loadedRecord: SampleData = { id: 'rec-1', name: 'Equipo Original' }
		rerender({ initialData: loadedRecord })

		expect(result.current.formData).toEqual(loadedRecord)
		expect(result.current.hasChanges).toBe(false)

		act(() => {
			result.current.handleChange('name', 'Nombre Editado')
		})

		expect(result.current.formData.name).toBe('Nombre Editado')
		expect(result.current.hasChanges).toBe(true)

		act(() => {
			result.current.discardChanges()
		})

		expect(result.current.formData).toEqual(loadedRecord)
		expect(result.current.hasChanges).toBe(false)
	})
})
