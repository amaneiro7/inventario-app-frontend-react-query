import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import {
	type AppSettingsDto,
	type AppSettingsPrimitives,
	type MonitoringStatusResponseDto
} from '../dto/AppSettings.dto'
import { type AppSettingsKey } from '../value-object/AppSettingsKey'

export abstract class AppSettingsRepository {
	abstract getByKey({ key }: { key: Primitives<AppSettingsKey> }): Promise<AppSettingsDto>
	abstract getAll(): Promise<AppSettingsDto[]>
	abstract getAllowedDomains(): Promise<AppSettingsDto>
	abstract getMonitoringStatus(): Promise<MonitoringStatusResponseDto>
	abstract update({
		key,
		payload
	}: {
		key: Primitives<AppSettingsKey>
		payload: AppSettingsPrimitives
	}): Promise<{ message: string }>
	abstract updateMultiple({
		settings
	}: {
		settings: AppSettingsPrimitives[]
	}): Promise<{ message: string }>
}
