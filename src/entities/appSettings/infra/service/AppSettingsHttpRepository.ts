import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import {
	type AppSettingsDto,
	type AppSettingsPrimitives,
	type MonitoringStatusResponseDto
} from '../../domain/dto/AppSettings.dto'
import { appSettingsUrl } from '../../domain/entity/baseUrl'
import { AppSettingsRepository } from '../../domain/repository/AppSettingsRepository'
import { type AppSettingsKey } from '../../domain/value-object/AppSettingsKey'

export class AppSettingsHttpRepository extends AppSettingsRepository {
	async getByKey({ key }: { key: Primitives<AppSettingsKey> }): Promise<AppSettingsDto> {
		return await fetching<AppSettingsDto>({
			url: `${appSettingsUrl}/${encodeURIComponent(key)}`,
			method: 'GET'
		})
	}

	async getAll(): Promise<AppSettingsDto[]> {
		return await fetching<AppSettingsDto[]>({
			url: appSettingsUrl,
			method: 'GET'
		})
	}

	async getAllowedDomains(): Promise<AppSettingsDto> {
		return await fetching<AppSettingsDto>({
			url: `${appSettingsUrl}/allowed-domains`,
			method: 'GET'
		})
	}

	async getMonitoringStatus(): Promise<MonitoringStatusResponseDto> {
		return await fetching<MonitoringStatusResponseDto>({
			url: `${appSettingsUrl}/monitoring-status`,
			method: 'GET'
		})
	}

	async update({
		key,
		payload
	}: {
		key: Primitives<AppSettingsKey>
		payload: AppSettingsPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${appSettingsUrl}/${encodeURIComponent(key)}`,
			data: payload
		})
	}

	async updateMultiple({
		settings
	}: {
		settings: AppSettingsPrimitives[]
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${appSettingsUrl}/bulk-update`,
			data: settings
		})
	}
}
