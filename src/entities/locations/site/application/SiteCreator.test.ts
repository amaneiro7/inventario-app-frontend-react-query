import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type SiteRepository } from '../domain/repository/SiteRepository'
import { SiteCreator } from './SiteCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const VALID_CITY_ID = '22222222-2222-4222-8222-222222222222'

function createMockRepository(overrides: Partial<SiteRepository> = {}): SiteRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('SiteCreator', () => {
	const baseParams = {
		name: 'Torre BNC',
		address: 'Av. Francisco de Miranda',
		cityId: VALID_CITY_ID
	}

	it('crea y actualiza un sitio válido', async () => {
		const repository = createMockRepository()
		const creator = new SiteCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflictCreator = new SiteCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(conflictCreator.create({ ...baseParams, id: VALID_ID })).rejects.toBeInstanceOf(
			ConflictError
		)

		const forbiddenCreator = new SiteCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
