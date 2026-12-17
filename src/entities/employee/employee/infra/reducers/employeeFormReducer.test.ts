import { describe, expect, it } from 'vitest'
import { Nationalities } from '../../domain/value-object/EmployeeNationality'
import { EmployeeTypes } from '../../domain/value-object/EmployeeType'
import { employeeFormReducer, initialEmployeeState } from './employeeFormReducer'

describe('employeeFormReducer', () => {
	it('configura requeridos, deshabilitados y segmentos al inicializar empleado REGULAR', () => {
		const next = employeeFormReducer(initialEmployeeState, {
			type: 'init',
			payload: {
				formData: {
					...initialEmployeeState.formData,
					type: EmployeeTypes.REGULAR,
					employeeCode: 1234,
					cedula: 17088732,
					phone: ['04141234567'],
					extension: ['02125551234']
				}
			}
		})

		expect(next.formData.nationality).toBe(Nationalities.V)
		expect(next.disabled.employeeCode).toBe(false)
		expect(next.disabled.unidadId).toBe(false)
		expect(next.required.employeeCode).toBe(true)
		expect(next.required.unidadId).toBe(true)
		expect(next.helpers.phoneSegments).toEqual([{ operadora: '0414', numero: '1234567' }])
		expect(next.helpers.extensionSegments).toEqual([{ operadora: '0212', numero: '5551234' }])
	})

	it('deshabilita jerarquía, cédula y código cuando el tipo es GENERIC', () => {
		const next = employeeFormReducer(initialEmployeeState, {
			type: 'reset',
			payload: {
				formData: {
					...initialEmployeeState.formData,
					type: EmployeeTypes.GENERIC,
					employeeCode: 999,
					cedula: 12345678
				}
			}
		})

		expect(next.formData.employeeCode).toBe('')
		expect(next.formData.cedula).toBe('')
		expect(next.formData.nationality).toBe('')
		expect(next.disabled.cedula).toBe(true)
		expect(next.disabled.unidadId).toBe(true)
		expect(next.required.name).toBe(false)
		expect(next.required.unidadId).toBe(false)
	})

	it('cambia reglas dinámicamente al cambiar type a APPRENTICE o CONTRACTOR', () => {
		const apprentice = employeeFormReducer(initialEmployeeState, {
			type: 'type',
			payload: { value: EmployeeTypes.APPRENTICE }
		})

		expect(apprentice.required.unidadId).toBe(false)
		expect(apprentice.required.employeeCode).toBe(false)
		expect(apprentice.disabled.employeeCode).toBe(true)

		const contractor = employeeFormReducer(initialEmployeeState, {
			type: 'type',
			payload: { value: EmployeeTypes.CONTRACTOR }
		})

		expect(contractor.required.unidadId).toBe(true)
		expect(contractor.required.cargoId).toBe(true)
		expect(contractor.disabled.unidadId).toBe(false)
	})

	it('valida userName y reinicia cargoId al cambiar unidadId', () => {
		const withInvalidUser = employeeFormReducer(initialEmployeeState, {
			type: 'userName',
			payload: { value: 'a' }
		})
		expect(withInvalidUser.errors.userName).not.toBe('')

		const withCargo = {
			...initialEmployeeState,
			formData: {
				...initialEmployeeState.formData,
				unidadId: 'u-1',
				cargoId: 'c-1'
			}
		}
		const updatedUnit = employeeFormReducer(withCargo, {
			type: 'unidadId',
			payload: { value: 'u-2' }
		})

		expect(updatedUnit.formData.unidadId).toBe('u-2')
		expect(updatedUnit.formData.cargoId).toBe('')
	})

	it('gestiona addPhone, removePhone y clearPhone respetando el mínimo de un elemento', () => {
		const populated = {
			...initialEmployeeState,
			formData: { ...initialEmployeeState.formData, phone: ['04141234567'] },
			helpers: {
				...initialEmployeeState.helpers,
				phoneSegments: [{ operadora: '0414', numero: '1234567' }]
			}
		}

		const added = employeeFormReducer(populated, { type: 'addPhone' })
		expect(added.formData.phone).toEqual(['04141234567', ''])
		expect(added.helpers.phoneSegments).toHaveLength(2)

		// Si el último ya está vacío, no agrega otro
		const ignoredAdd = employeeFormReducer(added, { type: 'addPhone' })
		expect(ignoredAdd.formData.phone).toHaveLength(2)

		const removed = employeeFormReducer(added, { type: 'removePhone', payload: { index: 1 } })
		expect(removed.formData.phone).toEqual(['04141234567'])

		// Con un solo elemento removePhone no lo elimina, pero clearPhone lo limpia
		const cantRemoveLast = employeeFormReducer(removed, {
			type: 'removePhone',
			payload: { index: 0 }
		})
		expect(cantRemoveLast.formData.phone).toHaveLength(1)

		const cleared = employeeFormReducer(removed, {
			type: 'clearPhone',
			payload: { index: 0 }
		})
		expect(cleared.formData.phone).toEqual([''])
		expect(cleared.helpers.phoneSegments[0]).toEqual({ operadora: '', numero: '' })
	})
})
