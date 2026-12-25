import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type SoftwareProfileRepository } from '../domain/repository/SoftwareProfileRepository'
import { SoftwareProfileCreator } from './SoftwareProfileUseCases'

function createMockProfileRepository(
	overrides: Partial<SoftwareProfileRepository> = {}
): SoftwareProfileRepository {
	return {
		getAll: vi.fn(),
		getById: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Perfil creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Perfil actualizado' }),
		delete: vi.fn(),
		getDeviceCompliance: vi.fn(),
		applyToDevice: vi.fn(),
		...overrides
	}
}

describe('SoftwareProfileCreator', () => {
	it('crea un perfil nuevo omitiendo version', async () => {
		const repository = createMockProfileRepository()
		const creator = new SoftwareProfileCreator(repository)

		const res = await creator.create({
			payload: {
				name: 'Estándar Base',
				isBaseDefault: true,
				isActive: true,
				cargoIds: [],
				categoryIds: [],
				items: [{ softwareId: 'sw-1', isRequired: true }]
			}
		})

		expect(res).toEqual({ message: 'Perfil creado' })
		expect(repository.save).toHaveBeenCalledWith({
			name: 'Estándar Base',
			description: null,
			isBaseDefault: true,
			isActive: true,
			cargoIds: [],
			categoryIds: [],
			items: [{ softwareId: 'sw-1', defaultLicenseId: null, isRequired: true, notes: null }]
		})
	})

	it('exige version al actualizar un perfil existente', async () => {
		const repository = createMockProfileRepository()
		const creator = new SoftwareProfileCreator(repository)

		await expect(
			creator.create({
				id: 'prof-1',
				payload: {
					name: 'Estándar Base',
					items: [{ softwareId: 'sw-1', isRequired: true }]
				}
			})
		).rejects.toThrow(/número de versión/i)

		expect(repository.update).not.toHaveBeenCalled()
	})

	it('actualiza incluyendo version y preserva ConflictError y ForbiddenError', async () => {
		const repository = createMockProfileRepository()
		const creator = new SoftwareProfileCreator(repository)

		await creator.create({
			id: 'prof-1',
			payload: {
				name: 'Estándar Base',
				version: 2,
				items: [{ softwareId: 'sw-1', isRequired: true }]
			}
		})

		expect(repository.update).toHaveBeenCalledWith('prof-1', {
			name: 'Estándar Base',
			description: null,
			isBaseDefault: false,
			isActive: true,
			cargoIds: [],
			categoryIds: [],
			version: 2,
			items: [{ softwareId: 'sw-1', defaultLicenseId: null, isRequired: true, notes: null }]
		})

		const conflictCreator = new SoftwareProfileCreator(
			createMockProfileRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('Conflicto de versión'))
			})
		)
		await expect(
			conflictCreator.create({
				id: 'prof-1',
				payload: {
					name: 'Estándar Base',
					version: 1,
					items: [{ softwareId: 'sw-1', isRequired: true }]
				}
			})
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new SoftwareProfileCreator(
			createMockProfileRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('Sin permiso'))
			})
		)
		await expect(
			forbiddenCreator.create({
				payload: {
					name: 'Estándar Base',
					items: [{ softwareId: 'sw-1', isRequired: true }]
				}
			})
		).rejects.toBeInstanceOf(ForbiddenError)
	})
})
