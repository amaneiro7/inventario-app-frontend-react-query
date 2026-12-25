import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { Icon } from '@/shared/ui/icon/Icon'
import {
	formatDurationSeconds,
	type GlobalUptimeDashboardDto
} from './useGlobalUptimeDashboard'

interface UptimeKpiGridProps {
	data?: GlobalUptimeDashboardDto
	isLoading: boolean
}

export function UptimeKpiGrid({ data, isLoading }: UptimeKpiGridProps) {
	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			<BasicStatCard
				title="Uptime global"
				value={`${(data?.globalUptimePercentage ?? 0).toFixed(2)}%`}
				desc={`Monitoreado: ${formatDurationSeconds(data?.totalMonitoredSeconds ?? 0)}`}
				loading={isLoading}
				icon={
					<Icon
						name="wifi"
						aria-hidden="true"
						className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
					/>
				}
			/>
			<BasicStatCard
				title="Caídas registradas"
				value={data?.totalOutages ?? 0}
				desc={`Offline total: ${formatDurationSeconds(data?.totalOfflineSeconds ?? 0)}`}
				loading={isLoading}
				icon={
					<Icon
						name="alertTriangle"
						aria-hidden="true"
						className="h-4 w-4 text-amber-600 dark:text-amber-400"
					/>
				}
			/>
			<BasicStatCard
				title="Fuera de línea ahora"
				value={data?.currentlyOfflineCount ?? 0}
				desc="Caídas activas en curso"
				loading={isLoading}
				icon={
					<Icon
						name="wifiOff"
						aria-hidden="true"
						className="text-rojo h-4 w-4 dark:text-red-400"
					/>
				}
			/>
			<BasicStatCard
				title="MTTR promedio"
				value={formatDurationSeconds(data?.avgOutageDurationSeconds ?? 0)}
				desc="Tiempo medio de recuperación"
				loading={isLoading}
				icon={
					<Icon
						name="activity"
						aria-hidden="true"
						className="text-azul dark:text-azul-300 h-4 w-4"
					/>
				}
			/>
		</div>
	)
}
