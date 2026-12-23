import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { type EventManager } from '@/entities/shared/domain/Observer/EventManager'
import { type AccessPolicySaveRepository } from '../domain/repository/AccessPolicySaveRepository'
import { AccessPolicyCreator } from './AccessPolicyCreator'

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
		const save = vi.fn().mockResolvedValue({ message: 'Creado' })
		const update = vi.fn().mockResolvedValue({ message: 'Actualizado' })
		const repository: AccessPolicySaveRepository = { save, update }
		const events: EventManager = { notify: vi.fn() } as unknown as EventManager
		const creator = new AccessPolicyCreator(repository, events)

		await creator.create(baseParams)
		expect(save).toHaveBeenCalledTimes(1)
		expect(save.mock.calls[0][0].payload).not.toHaveProperty('version')

		const policyId = '22222222-2222-4222-8222-222222222222'
		await creator.create({
			...baseParams,
			id: policyId,
			version: 3
		})

		expect(update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: policyId,
				payload: expect.objectContaining({ version: 3 })
			})
		)
	})

	it('preserva la instancia de ConflictError ante HTTP 409', async () => {
		const conflict = new ConflictError('El registro fue modificado por otro usuario.')
		const repository: AccessPolicySaveRepository = {
			save: vi.fn(),
			update: vi.fn().mockRejectedValue(conflict)
		}
		const events: EventManager = { notify: vi.fn() } as unknown as EventManager
		const creator = new AccessPolicyCreator(repository, events)

		await expect(
			creator.create({
				...baseParams,
				id: '22222222-2222-4222-8222-222222222222',
				version: 1
			})
		).rejects.toBeInstanceOf(ConflictError)
	})
})
