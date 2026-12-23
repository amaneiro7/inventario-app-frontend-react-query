import { describe, expect, it, vi } from 'vitest'
import { AgencyClassificationEnum } from '../domain/value-object/AgencyClassification'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { LocationStatusOptions } from '@/entities/locations/locationStatus/domain/entity/LocationStatusOptions'
import { type EventManager } from '@/entities/shared/domain/Observer/EventManager'
import { type LocationSaveRepository } from '../domain/repository/LocationSaveRepository'
import { LocationCreator } from './LocationCreator'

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
		const save = vi.fn().mockResolvedValue({ message: 'Creado' })
		const update = vi.fn().mockResolvedValue({ message: 'Actualizado' })
		const repository: LocationSaveRepository = { save, update }
		const events: EventManager = { notify: vi.fn() } as unknown as EventManager
		const creator = new LocationCreator(repository, events)

		await creator.create(baseParams)
		expect(save).toHaveBeenCalledTimes(1)
		expect(save.mock.calls[0][0].payload).not.toHaveProperty('version')

		const locationId = '22222222-2222-4222-8222-222222222222'
		await creator.create({
			...baseParams,
			id: locationId,
			version: 5
		})

		expect(update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: locationId,
				payload: expect.objectContaining({ version: 5 })
			})
		)
	})
})
