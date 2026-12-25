import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type AppSettingsParams } from '../domain/dto/AppSettings.dto'
import { AppSettings } from '../domain/entity/AppSettings'
import { type AppSettingsRepository } from '../domain/repository/AppSettingsRepository'
import { type AppSettingsKey } from '../domain/value-object/AppSettingsKey'

export class AppSettingsUpdater {
	constructor(private readonly repository: AppSettingsRepository) {}

	async update(
		params: AppSettingsParams & { key: Primitives<AppSettingsKey> }
	): Promise<{ message: string }> {
		const payload = AppSettings.create(params).toPrimitives()
		return await this.repository.update({ key: params.key, payload })
	}

	async updateMultiple(
		settings: (AppSettingsParams & { key: Primitives<AppSettingsKey> })[]
	): Promise<{ message: string }> {
		const settingsToUpdate = settings.map(setting => AppSettings.create(setting).toPrimitives())
		return await this.repository.updateMultiple({ settings: settingsToUpdate })
	}
}
