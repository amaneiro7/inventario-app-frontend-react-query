import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type PermissionGroupRepository } from '../domain/repository/PermissionGroupRepository'
import { normalizePermissionGroupListResponse } from '../infra/service/PermissionGroupHttpRepository'
import { PermissionGroupCreator } from './PermissionGroupCreator'
import { PermissionGroupRemover } from './PermissionGroupRemover'

vi.mock('@/shared/api/api', () => ({
	fetching: vi.fn()
}))

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const PERMISSION_ID = '22222222-2222-4222-8222-222222222222'

function createMockRepository(
	overrides: Partial<PermissionGroupRepository> = {}
): PermissionGroupRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		deleteById: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('PermissionGroup use cases', () => {
	const baseParams = {
		name: 'Soporte Nivel 1',
		description: 'Permisos básicos de soporte',
		permissions: [PERMISSION_ID]
	}

	it('crea, actualiza y elimina un grupo preservando errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new PermissionGroupCreator(repository)
		const remover = new PermissionGroupRemover(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))

		await remover.execute({ id: VALID_ID })
		expect(repository.deleteById).toHaveBeenCalledWith({ id: VALID_ID })

		const conflictCreator = new PermissionGroupCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...baseParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenRemover = new PermissionGroupRemover(
			createMockRepository({
				deleteById: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenRemover.execute({ id: VALID_ID })).rejects.toBeInstanceOf(
			ForbiddenError
		)
	})

	it('normaliza la respuesta del listado cuando info falta o total viene como string', () => {
		const sampleItem = {
			id: VALID_ID,
			name: 'Soporte Nivel 1',
			description: 'Permisos básicos de soporte',
			permissions: [],
			updatedAt: '2026-12-26T00:00:00.000Z'
		}

		expect(
			normalizePermissionGroupListResponse({
				data: [sampleItem],
				info: { total: 5, page: 2, totalPage: 3 }
			})
		).toEqual({
			data: [sampleItem],
			info: { total: 5, page: 2, totalPage: 3 }
		})

		expect(normalizePermissionGroupListResponse({ data: [sampleItem] })).toEqual({
			data: [sampleItem],
			info: { total: 1, page: 1, totalPage: 1 }
		})

		expect(normalizePermissionGroupListResponse({ data: [sampleItem], total: '12' })).toEqual({
			data: [sampleItem],
			info: { total: 12, page: 1, totalPage: 1 }
		})

		expect(
			normalizePermissionGroupListResponse({
				data: [sampleItem],
				meta: { total: 30, page: 2, totalPages: 3 }
			})
		).toEqual({
			data: [sampleItem],
			info: { total: 30, page: 2, totalPage: 3 }
		})
	})
})
