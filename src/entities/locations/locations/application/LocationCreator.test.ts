import { describe, expect, it, vi } from 'vitest'
import { LocationStatusOptions } from '@/entities/locations/locationStatus/domain/entity/LocationStatusOptions'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type LocationRepository } from '../domain/repository/LocationRepository'
import { AgencyClassificationEnum } from '../domain/value-object/AgencyClassification'
import { LocationCreator } from './LocationCreator'

function createMockRepository(overrides: Partial<LocationRepository> = {}): LocationRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('LocationCreator', () => {
	const baseParams = {
		name: 'Torre Principal',
		typeOfSiteId: TypeOfSiteOptions.ADMINISTRATIVE,
		siteId: '11111111-1111-4111-8111-111111111111',
		subnet: '10.10.1.0',
		locationStatusId: LocationStatusOptions.OPERATIONAL,
		agencyClassification: AgencyClassificationEnum.A,
		isplinks: []
	}

	it('omite version al crear e incluye version al actualizar', async () => {
		const repository = createMockRepository()
		const creator = new LocationCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)
		expect(
			(repository.save as ReturnType<typeof vi.fn>).mock.calls[0][0].payload
		).not.toHaveProperty('version')

		const locationId = '22222222-2222-4222-8222-222222222222'
		await creator.create({
			...baseParams,
			id: locationId,
			version: 5
		})

		expect(repository.update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: locationId,
				payload: expect.objectContaining({ version: 5 })
			})
		)
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflictCreator = new LocationCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('Conflicto 409'))
			})
		)
		await expect(
			conflictCreator.create({
				...baseParams,
				id: '22222222-2222-4222-8222-222222222222',
				version: 1
			})
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new LocationCreator(
			createMockRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('Sin permiso 403'))
			})
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
