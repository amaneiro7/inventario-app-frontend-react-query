import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type ProcessorRepository } from '../domain/repository/ProcessorRepository'
import { ProcessorCreator } from './ProcessorCreator'

function createMockRepository(overrides: Partial<ProcessorRepository> = {}): ProcessorRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('ProcessorCreator', () => {
	const baseParams = {
		productCollection: 'Intel Core i5',
		numberModel: '12400',
		cores: 6,
		threads: true,
		frequency: 2.5
	}

	it('crea y actualiza un procesador válido', async () => {
		const repository = createMockRepository()
		const creator = new ProcessorCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		const id = '11111111-1111-4111-8111-111111111111'
		await creator.create({ ...baseParams, id })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id }))
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const id = '11111111-1111-4111-8111-111111111111'
		const conflictCreator = new ProcessorCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(conflictCreator.create({ ...baseParams, id })).rejects.toBeInstanceOf(
			ConflictError
		)

		const forbiddenCreator = new ProcessorCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
