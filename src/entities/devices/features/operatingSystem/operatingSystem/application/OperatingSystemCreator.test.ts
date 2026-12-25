import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type OperatingSystemRepository } from '../domain/repository/OperatingSystemRepository'
import { OperatingSystemCreator } from './OperatingSystemCreator'

function createMockRepository(
	overrides: Partial<OperatingSystemRepository> = {}
): OperatingSystemRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('OperatingSystemCreator', () => {
	const baseParams = {
		name: 'Windows 11 Pro',
		operatingSystemFamilyId: '1',
		version: '24H2',
		buildNumber: '26100'
	}

	it('crea y actualiza una versión de sistema operativo', async () => {
		const repository = createMockRepository()
		const creator = new OperatingSystemCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)
		expect(repository.update).not.toHaveBeenCalled()

		await creator.create({ ...baseParams, id: '38' })
		expect(repository.update).toHaveBeenCalledWith(
			expect.objectContaining({ id: '38' })
		)
	})

	it('rechaza un nombre inválido sin invocar al repositorio', async () => {
		const repository = createMockRepository()
		const creator = new OperatingSystemCreator(repository)

		await expect(creator.create({ ...baseParams, name: 'W' })).rejects.toThrow()
		expect(repository.save).not.toHaveBeenCalled()
		expect(repository.update).not.toHaveBeenCalled()
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflictCreator = new OperatingSystemCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('Conflicto 409'))
			})
		)
		await expect(conflictCreator.create({ ...baseParams, id: '38' })).rejects.toBeInstanceOf(
			ConflictError
		)

		const forbiddenCreator = new OperatingSystemCreator(
			createMockRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('Sin permiso 403'))
			})
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
