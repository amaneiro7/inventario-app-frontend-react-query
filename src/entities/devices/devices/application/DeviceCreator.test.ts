import { describe, expect, it, vi } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { type DeviceRepository } from '../domain/repository/DeviceRepository'
import { DeviceCreator } from './DeviceCreator'

function createMockRepository(overrides: Partial<DeviceRepository> = {}): DeviceRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		download: vi.fn(),
		...overrides
	}
}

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
		const repository = createMockRepository()
		const creator = new DeviceCreator(repository)

		await creator.create(baseParams as never)
		expect(repository.save).toHaveBeenCalledTimes(1)
		expect(
			(repository.save as ReturnType<typeof vi.fn>).mock.calls[0][0].payload
		).not.toHaveProperty('version')

		const deviceUuid = '22222222-2222-4222-8222-222222222222'
		await creator.create({
			...baseParams,
			id: deviceUuid,
			version: 4
		} as never)

		expect(repository.update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: deviceUuid,
				payload: expect.objectContaining({
					version: 4
				})
			})
		)
	})

	it('preserva ConflictError (409) y ForbiddenError (403 campos inmutables / ABAC)', async () => {
		const conflictCreator = new DeviceCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('Conflicto 409'))
			})
		)
		await expect(
			conflictCreator.create({
				...baseParams,
				id: '22222222-2222-4222-8222-222222222222',
				version: 1
			} as never)
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new DeviceCreator(
			createMockRepository({
				update: vi
					.fn()
					.mockRejectedValue(new ForbiddenError('No puedes editar serial/marca/modelo'))
			})
		)
		await expect(
			forbiddenCreator.create({
				...baseParams,
				id: '22222222-2222-4222-8222-222222222222',
				version: 1
			} as never)
		).rejects.toBeInstanceOf(ForbiddenError)
	})
})
