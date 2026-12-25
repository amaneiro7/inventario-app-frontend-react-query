import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type AccessPolicyRepository } from '../domain/repository/AccessPolicyRepository'
import { AccessPolicyCreator } from './AccessPolicyCreator'

function createMockRepository(
	overrides: Partial<AccessPolicyRepository> = {}
): AccessPolicyRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		deleteById: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('AccessPolicyCreator', () => {
	const baseParams = {
		name: 'Política Norte',
		roleId: null,
		cargoId: null,
		unidadId: null,
		permissionGroupIds: ['11111111-1111-4111-8111-111111111111'],
		priority: 10,
		allowedCategoryIds: null
	}

	it('omite version al crear e incluye version al actualizar', async () => {
		const repository = createMockRepository()
		const creator = new AccessPolicyCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)
		expect(
			(repository.save as ReturnType<typeof vi.fn>).mock.calls[0][0].payload
		).not.toHaveProperty('version')

		const policyId = '22222222-2222-4222-8222-222222222222'
		await creator.create({
			...baseParams,
			id: policyId,
			version: 3
		})

		expect(repository.update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: policyId,
				payload: expect.objectContaining({ version: 3 })
			})
		)
	})

	it('preserva ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflictCreator = new AccessPolicyCreator(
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

		const forbiddenCreator = new AccessPolicyCreator(
			createMockRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('Sin permiso 403'))
			})
		)

		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})

	it('rechaza un nombre inválido sin invocar al repositorio', async () => {
		const repository = createMockRepository()
		const creator = new AccessPolicyCreator(repository)

		await expect(creator.create({ ...baseParams, name: 'A' })).rejects.toThrow()
		expect(repository.save).not.toHaveBeenCalled()
		expect(repository.update).not.toHaveBeenCalled()
	})
})
