import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type ISPLinkRepository } from '../domain/repository/ISPLinkRepository'
import { ISPLinkCreator } from './ISPLinkCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'

function createMockRepository(overrides: Partial<ISPLinkRepository> = {}): ISPLinkRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('ISPLinkCreator', () => {
	const baseParams = { name: 'CANTV Fibra' }

	it('crea y actualiza un proveedor ISP válido', async () => {
		const repository = createMockRepository()
		const creator = new ISPLinkCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflictCreator = new ISPLinkCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(conflictCreator.create({ ...baseParams, id: VALID_ID })).rejects.toBeInstanceOf(
			ConflictError
		)

		const forbiddenCreator = new ISPLinkCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
