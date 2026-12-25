import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type CityRepository } from '../domain/repository/CityRepository'
import { CityCreator } from './CityCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'

function createMockRepository(overrides: Partial<CityRepository> = {}): CityRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creada' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizada' }),
		...overrides
	}
}

describe('CityCreator', () => {
	const baseParams = {
		name: 'Caracas',
		stateId: '1'
	}

	it('crea y actualiza una ciudad válida', async () => {
		const repository = createMockRepository()
		const creator = new CityCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))
	})

	it('rechaza un nombre inválido y preserva ConflictError/ForbiddenError', async () => {
		const repository = createMockRepository()
		const creator = new CityCreator(repository)
		await expect(creator.create({ ...baseParams, name: 'A' })).rejects.toThrow()
		expect(repository.save).not.toHaveBeenCalled()

		const conflictCreator = new CityCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(conflictCreator.create({ ...baseParams, id: VALID_ID })).rejects.toBeInstanceOf(
			ConflictError
		)

		const forbiddenCreator = new CityCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
