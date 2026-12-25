import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type UnidadRepository } from '../domain/repository/UnidadRepository'
import { UnidadCreator } from './UnidadCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'

function createMockRepository(overrides: Partial<UnidadRepository> = {}): UnidadRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creada' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizada' }),
		...overrides
	}
}

describe('UnidadCreator', () => {
	const baseParams = {
		name: 'Gerencia de Tecnología',
		level: 2,
		isUnitActive: true,
		parentId: null,
		codigoInterno: '101',
		centroDeCosto: '200',
		cargos: []
	}

	it('crea y actualiza una unidad válida', async () => {
		const repository = createMockRepository()
		const creator = new UnidadCreator(repository)

		await creator.create(baseParams as never)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID } as never)
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflictCreator = new UnidadCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('409'))
			})
		)
		await expect(
			conflictCreator.create({ ...baseParams, id: VALID_ID } as never)
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new UnidadCreator(
			createMockRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenCreator.create(baseParams as never)).rejects.toBeInstanceOf(
			ForbiddenError
		)
	})
})
