import { describe, expect, it, vi } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'
import { type ModelRepository } from '../domain/repository/ModelRepository'
import { ModelCreator, type Params } from './ModelCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const BRAND_ID = '22222222-2222-4222-8222-222222222222'
const PROCESSOR_ID = '33333333-3333-4333-8333-333333333333'

function createMockRepository(overrides: Partial<ModelRepository> = {}): ModelRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		download: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('ModelCreator', () => {
	const monitorParams = {
		name: 'Dell P2422H',
		mainCategoryId: MainCategoryOptions.SCREENS,
		categoryId: CategoryOptions.MONITOR,
		brandId: BRAND_ID,
		generic: false,
		processors: [PROCESSOR_ID],
		screenSize: 24,
		hasDVI: false,
		hasHDMI: true,
		hasVGA: true
	} as Params

	const genericParams = {
		name: 'Mouse Optico',
		mainCategoryId: MainCategoryOptions.PARTS,
		categoryId: CategoryOptions.MOUSE,
		brandId: BRAND_ID,
		generic: true,
		processors: []
	} as unknown as Params

	it('crea modelo polimórfico (monitor) y genérico, y actualiza con id', async () => {
		const repository = createMockRepository()
		const creator = new ModelCreator(repository)

		await creator.create(monitorParams)
		expect(repository.save).toHaveBeenCalledWith({
			payload: expect.objectContaining({
				name: 'Dell P2422H',
				categoryId: CategoryOptions.MONITOR,
				screenSize: 24,
				hasHDMI: true
			})
		})

		await creator.create({ ...genericParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith({
			id: VALID_ID,
			payload: expect.objectContaining({
				name: 'Mouse Optico',
				categoryId: CategoryOptions.MOUSE
			})
		})
	})

	it('valida reglas de dominio y preserva errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new ModelCreator(repository)

		await expect(
			creator.create({ ...monitorParams, name: 'A' } as Params)
		).rejects.toThrow()

		const conflictCreator = new ModelCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...genericParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new ModelCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(genericParams)).rejects.toBeInstanceOf(ForbiddenError)
	})

	it('permite crear modelos de Televisores (26) con tamaño de hasta 120 pulgadas', async () => {
		const repository = createMockRepository()
		const creator = new ModelCreator(repository)

		await creator.create({
			...monitorParams,
			name: 'Samsung QLED 85',
			categoryId: CategoryOptions.TELEVISORES,
			screenSize: 85
		} as Params)

		expect(repository.save).toHaveBeenCalledWith({
			payload: expect.objectContaining({
				categoryId: CategoryOptions.TELEVISORES,
				screenSize: 85
			})
		})
	})
})
