import { describe, expect, it, vi } from 'vitest'
import { DeviceCreator } from './DeviceCreator'
import { type DeviceSaveRepository } from '../domain/repository/DeviceSaveRepository'
import { type EventManager } from '@/entities/shared/domain/Observer/EventManager'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'

describe('DeviceCreator', () => {
	const baseParams = {
		serial: 'SN-12345',
		activo: 'ACT-001',
		statusId: StatusOptions.INUSE,
		categoryId: CategoryOptions.MONITOR,
		brandId: '33333333-3333-4333-8333-333333333333',
		modelId: '44444444-4444-4444-8444-444444444444',
		employeeId: '55555555-5555-4555-8555-555555555555',
		locationId: '66666666-6666-4666-8666-666666666666',
		typeOfSiteId: TypeOfSiteOptions.ADMINISTRATIVE,
		observation: '',
		stockNumber: '',
		parentDeviceId: null,
		genericModel: false
	}

	it('omite version al crear un nuevo dispositivo y la incluye al actualizar un existente', async () => {
		const save = vi.fn().mockResolvedValue({ message: 'Creado' })
		const update = vi.fn().mockResolvedValue({ message: 'Actualizado' })
		const repository: DeviceSaveRepository = { save, update }
		const events: EventManager = { notify: vi.fn() } as unknown as EventManager
		const creator = new DeviceCreator(repository, events)

		await creator.create(baseParams as never)
		expect(save).toHaveBeenCalledTimes(1)
		expect(save.mock.calls[0][0].payload).not.toHaveProperty('version')

		const deviceUuid = '22222222-2222-4222-8222-222222222222'
		await creator.create({
			...baseParams,
			id: deviceUuid,
			version: 4
		} as never)

		expect(update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: deviceUuid,
				payload: expect.objectContaining({
					version: 4
				})
			})
		)
	})
})
