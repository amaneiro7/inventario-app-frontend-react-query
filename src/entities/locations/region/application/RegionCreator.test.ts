import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type RegionRepository } from '../domain/repository/RegionRepository'
import { RegionCreator } from './RegionCreator'

function createMockRepository(overrides: Partial<RegionRepository> = {}): RegionRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn(),
		update: vi.fn().mockResolvedValue({ message: 'Actualizada' }),
		...overrides
	}
}

describe('RegionCreator', () => {
	it('exige id para actualizar una región y preserva errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new RegionCreator(repository)

		await expect(
			creator.create({ name: 'Región Capital', administrativeRegionId: '1' } as never)
		).rejects.toThrow(/id is required/i)

		await creator.create({
			id: '1',
			name: 'Región Capital',
			administrativeRegionId: '1'
		} as never)
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }))

		const conflictCreator = new RegionCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({
				id: '1',
				name: 'Región Capital',
				administrativeRegionId: '1'
			} as never)
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new RegionCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(
			forbiddenCreator.create({
				id: '1',
				name: 'Región Capital',
				administrativeRegionId: '1'
			} as never)
		).rejects.toBeInstanceOf(ForbiddenError)
	})
})
