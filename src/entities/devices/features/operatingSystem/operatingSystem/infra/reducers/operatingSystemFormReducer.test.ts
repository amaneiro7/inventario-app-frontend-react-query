import { describe, expect, it } from 'vitest'
import { OperatingSystem } from '../../domain/entity/OperatingSystem'
import { adaptOperatingSystemData } from '../../lib/adaptOperatingSystemData'
import {
	OperatingSystemFormReducer,
	initialOperatingSystemState
} from './operatingSystemFormReducer'

describe('OperatingSystem domain & OperatingSystemFormReducer', () => {
	it('valida nombre y normaliza valores nulos de version y buildNumber en entidad', () => {
		const entity = OperatingSystem.create({
			name: 'Ubuntu 24.04 LTS',
			buildNumber: '',
			version: '24.04',
			operatingSystemFamilyId: 'fam-linux'
		})

		expect(entity.toPrimitives()).toEqual({
			name: 'Ubuntu 24.04 LTS',
			buildNumber: null,
			version: '24.04',
			operatingSystemFamilyId: 'fam-linux'
		})

		expect(() =>
			OperatingSystem.create({
				name: 'A',
				buildNumber: null,
				version: null,
				operatingSystemFamilyId: 'fam-1'
			})
		).toThrow()
	})

	it('actualiza campos y valida errores correctamente en el reducer', () => {
		let state = OperatingSystemFormReducer(initialOperatingSystemState, {
			type: 'name',
			payload: { value: 'W' }
		})
		expect(state.errors.name).not.toBe('')

		state = OperatingSystemFormReducer(state, {
			type: 'name',
			payload: { value: 'Windows 11 Pro' }
		})
		expect(state.errors.name).toBe('')

		state = OperatingSystemFormReducer(state, {
			type: 'operatingSystemFamilyId',
			payload: { value: '' }
		})
		expect(state.errors.operatingSystemFamilyId).not.toBe('')

		state = OperatingSystemFormReducer(state, {
			type: 'operatingSystemFamilyId',
			payload: { value: 'fam-win' }
		})
		expect(state.errors.operatingSystemFamilyId).toBe('')

		state = OperatingSystemFormReducer(state, {
			type: 'version',
			payload: { value: '23H2' }
		})
		state = OperatingSystemFormReducer(state, {
			type: 'buildNumber',
			payload: { value: '22631' }
		})
		expect(state.errors.version).toBe('')
		expect(state.errors.buildNumber).toBe('')
	})

	it('adapta DTOs con campos nulos o familia anidada para inicializar el formulario', () => {
		const adapted = adaptOperatingSystemData({
			id: 'os-1',
			name: 'Windows 10 Pro',
			buildNumber: null as unknown as string,
			version: null as unknown as string,
			operatingSystemFamilyId: '',
			family: { id: 'fam-win', name: 'Windows' },
			updatedAt: '2026-06-15T10:00:00.000Z'
		})

		expect(adapted).toEqual({
			id: 'os-1',
			name: 'Windows 10 Pro',
			buildNumber: '',
			version: '',
			operatingSystemFamilyId: 'fam-win',
			updatedAt: '2026-06-15T10:00:00.000Z'
		})
	})
})
