import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type CargoRepository } from '../domain/repository/CargoRepository'
import { CargoCreator } from './CargoCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'

function createMockRepository(overrides: Partial<CargoRepository> = {}): CargoRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('CargoCreator', () => {
	const baseParams = {
		name: 'Analista de Soporte',
		unidades: []
	}

	it('crea y actualiza un cargo válido', async () => {
		const repository = createMockRepository()
		const creator = new CargoCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))
	})

	it('rechaza un nombre inválido y preserva ConflictError/ForbiddenError', async () => {
		const repository = createMockRepository()
		const creator = new CargoCreator(repository)
		await expect(creator.create({ ...baseParams, name: 'A' })).rejects.toThrow()
		expect(repository.save).not.toHaveBeenCalled()

		const conflictCreator = new CargoCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('409'))
			})
		)
		await expect(conflictCreator.create({ ...baseParams, id: VALID_ID })).rejects.toBeInstanceOf(
			ConflictError
		)

		const forbiddenCreator = new CargoCreator(
			createMockRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
