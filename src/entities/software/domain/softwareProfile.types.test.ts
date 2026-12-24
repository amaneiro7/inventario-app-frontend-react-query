import { describe, expect, it } from 'vitest'
import {
	buildSoftwareProfilePayload,
	mapSoftwareProfileDtoToForm,
	type SoftwareProfileDto,
	type SoftwareProfileFormValues,
	validateSoftwareProfileForm
} from './softwareProfile.types'

describe('softwareProfile.types helpers', () => {
	it('valida nombre, al menos un item y software único dentro del perfil', () => {
		const base: SoftwareProfileFormValues = {
			name: 'A',
			description: '',
			isBaseDefault: false,
			isActive: true,
			cargoIds: [],
			categoryIds: [],
			items: [],
			version: 0
		}

		expect(validateSoftwareProfileForm(base)).toMatch(/al menos 2 caracteres/i)
		expect(validateSoftwareProfileForm({ ...base, name: 'Cajero Agencia' })).toMatch(
			/al menos un programa/i
		)
		expect(
			validateSoftwareProfileForm({
				...base,
				name: 'Cajero Agencia',
				items: [
					{ softwareId: 'sw-1', defaultLicenseId: '', isRequired: true, notes: '' },
					{ softwareId: 'sw-1', defaultLicenseId: '', isRequired: false, notes: '' }
				]
			})
		).toMatch(/repetir el mismo software/i)
	})

	it('construye payload con version en edición y mapea DTO a formulario', () => {
		const dto: SoftwareProfileDto = {
			id: 'prof-1',
			name: 'Estándar Base',
			description: 'Paquete inicial',
			isBaseDefault: true,
			isActive: true,
			version: 3,
			cargos: [{ id: 'c-1', name: 'Cajero' }],
			categories: [{ id: 'cat-1', name: 'Laptops' }],
			items: [
				{
					id: 'i-1',
					profileId: 'prof-1',
					softwareId: 'sw-1',
					defaultLicenseId: 'lic-1',
					isRequired: true,
					notes: 'Obligatorio'
				}
			]
		}

		const form = mapSoftwareProfileDtoToForm(dto)
		expect(form.version).toBe(3)
		expect(form.cargoIds).toEqual(['c-1'])
		expect(buildSoftwareProfilePayload(form, true)).toEqual({
			name: 'Estándar Base',
			description: 'Paquete inicial',
			isBaseDefault: true,
			isActive: true,
			cargoIds: ['c-1'],
			categoryIds: ['cat-1'],
			items: [
				{
					softwareId: 'sw-1',
					defaultLicenseId: 'lic-1',
					isRequired: true,
					notes: 'Obligatorio'
				}
			],
			version: 3
		})
	})
})
