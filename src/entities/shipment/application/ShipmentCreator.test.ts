import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type ShipmentRepository } from '../domain/repository/ShipmentRepository'
import { ReasonEnum } from '../domain/value-object/ShipmentReason'
import { StatusEnum } from '../domain/value-object/ShipmentStatus'
import { ShipmentCreator } from './ShipmentCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const ORIGIN_ID = '22222222-2222-4222-8222-222222222222'
const DESTINATION_ID = '33333333-3333-4333-8333-333333333333'
const DEVICE_ID = '44444444-4444-4444-8444-444444444444'
const EMPLOYEE_ID = '55555555-5555-4555-8555-555555555555'

function createMockRepository(
	overrides: Partial<ShipmentRepository> = {}
): ShipmentRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		...overrides
	}
}

describe('ShipmentCreator', () => {
	const createParams = {
		origin: ORIGIN_ID,
		destination: DESTINATION_ID,
		shipmentDate: '2026-12-01',
		deliveryDate: '',
		receivedBy: null,
		trackingNumber: 'TRK-001',
		observation: null,
		status: StatusEnum.PENDING,
		reason: ReasonEnum.TRANSFER,
		deviceIds: [DEVICE_ID]
	}

	it('crea y actualiza un envío respetando invariantes', async () => {
		const repository = createMockRepository()
		const creator = new ShipmentCreator(repository)

		await creator.create(createParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({
			...createParams,
			id: VALID_ID,
			status: StatusEnum.DELIVERED,
			deliveryDate: '2026-12-05',
			receivedBy: EMPLOYEE_ID
		})
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))
	})

	it('valida invariantes de dominio y preserva errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new ShipmentCreator(repository)

		await expect(
			creator.create({ ...createParams, destination: ORIGIN_ID })
		).rejects.toThrow()

		await expect(
			creator.create({ ...createParams, status: StatusEnum.DELIVERED, receivedBy: EMPLOYEE_ID })
		).rejects.toThrow()

		const conflictCreator = new ShipmentCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...createParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new ShipmentCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(createParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
