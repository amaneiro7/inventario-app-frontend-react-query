import { useQuery } from '@tanstack/react-query'
import { AppSettingsGetMonitoringStatus } from '../../application/AppSettingsGetMonitoringStatus'
import { AppSettingsHttpRepository } from '../service/AppSettingsHttpRepository'

const repository = new AppSettingsHttpRepository()
const getMonitoringStatus = new AppSettingsGetMonitoringStatus(repository)

export const useMonitoringStatus = (enabled = true) => {
	return useQuery({
		queryKey: ['appSettings', 'monitoring-status'],
		queryFn: () => getMonitoringStatus.execute(),
		staleTime: 60_000,
		enabled
	})
}
