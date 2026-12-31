import { type MonitoringStatusResponseDto } from '../domain/dto/AppSettings.dto'
import { type AppSettingsRepository } from '../domain/repository/AppSettingsRepository'

export class AppSettingsGetMonitoringStatus {
	constructor(private readonly repository: AppSettingsRepository) {}

	async execute(): Promise<MonitoringStatusResponseDto> {
		return await this.repository.getMonitoringStatus()
	}
}
