import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type AppSettingsRepository } from '../domain/repository/AppSettingsRepository'
import { SettingsTypeEnum } from '../domain/value-object/AppSettingsType'
import { AppSettingsUpdater } from './AppSettingsUpdater'

function createMockRepository(
	overrides: Partial<AppSettingsRepository> = {}
): AppSettingsRepository {
	return {
		getByKey: vi.fn(),
		getAll: vi.fn(),
		getAllowedDomains: vi.fn(),
		getMonitoringStatus: vi.fn(),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		updateMultiple: vi.fn().mockResolvedValue({ message: 'Actualizados' }),
		...overrides
	}
}

describe('AppSettingsUpdater', () => {
	const settingParam = {
		key: 'MAX_RETRIES',
		value: '5',
		type: SettingsTypeEnum.NUMBER
	}

	it('actualiza una y múltiples configuraciones delegando en el repositorio', async () => {
		const repository = createMockRepository()
		const updater = new AppSettingsUpdater(repository)

		await updater.update(settingParam)
		expect(repository.update).toHaveBeenCalledWith({
			key: 'MAX_RETRIES',
			payload: { key: 'MAX_RETRIES', value: '5' }
		})

		await updater.updateMultiple([settingParam])
		expect(repository.updateMultiple).toHaveBeenCalledWith({
			settings: [{ key: 'MAX_RETRIES', value: '5' }]
		})
	})

	it('valida el tipo de valor y preserva errores tipados', async () => {
		const repository = createMockRepository()
		const updater = new AppSettingsUpdater(repository)

		await expect(updater.update({ ...settingParam, value: 'no-num' })).rejects.toThrow()

		const conflictUpdater = new AppSettingsUpdater(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(conflictUpdater.update(settingParam)).rejects.toBeInstanceOf(ConflictError)

		const forbiddenUpdater = new AppSettingsUpdater(
			createMockRepository({
				updateMultiple: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenUpdater.updateMultiple([settingParam])).rejects.toBeInstanceOf(
			ForbiddenError
		)
	})
})
