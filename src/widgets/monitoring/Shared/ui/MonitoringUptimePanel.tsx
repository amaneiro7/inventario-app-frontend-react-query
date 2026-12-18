import { memo, useState } from 'react'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { Progress } from '@/shared/ui/Progress'
import { Badge } from '@/shared/ui/Badge'
import { Icon } from '@/shared/ui/icon/Icon'
import { cn } from '@/shared/lib/utils'
import type {
	UptimeRangePreset,
	UptimeTargetKind
} from '@/entities/shared/domain/dto/MonitoringUptime.dto'
import { useGetMonitoringUptime } from '../Model/useGetMonitoringUptime'
import { formatDurationSeconds, getUptimeHealthConfig } from '../Model/uptimeHelpers'
import { UptimeTimelineBar } from './UptimeTimelineBar'
import { UptimeOutagesTable } from './UptimeOutagesTable'

const PRESETS: { value: UptimeRangePreset; label: string }[] = [
	{ value: '24h', label: '24h' },
	{ value: '7d', label: '7 días' },
	{ value: '30d', label: '30 días' },
	{ value: '90d', label: '90 días' }
]

interface MonitoringUptimePanelProps {
	kind: UptimeTargetKind
	targetId: string
	enabled?: boolean
}

export const MonitoringUptimePanel = memo(
	({ kind, targetId, enabled = true }: MonitoringUptimePanelProps) => {
		const [preset, setPreset] = useState<UptimeRangePreset>('30d')
		const { data, isLoading, isError, refetch } = useGetMonitoringUptime({
			kind,
			targetId,
			preset,
			enabled
		})
		const rangeSelector = (
			<div className="border-border inline-flex rounded-md border bg-gray-50 p-0.5 dark:bg-slate-900">
				{PRESETS.map(item => (
					<button
						key={item.value}
						type="button"
						onClick={() => setPreset(item.value)}
						className={cn(
							'cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors',
							preset === item.value
								? 'bg-azul-700 text-white shadow-xs'
								: 'text-gray-600 hover:bg-gray-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
						)}
					>
						{item.label}
					</button>
				))}
			</div>
		)
		if (isLoading) {
			return (
				<CardDetail
					title="Disponibilidad (Uptime)"
					icon={<Icon name="activity" className="h-5 w-5" />}
					headerAction={rangeSelector}
				>
					<div className="space-y-4">
						<div className="h-16 animate-pulse rounded-md bg-gray-100 dark:bg-slate-800" />
						<div className="h-6 animate-pulse rounded-md bg-gray-100 dark:bg-slate-800" />
						<div className="h-32 animate-pulse rounded-md bg-gray-100 dark:bg-slate-800" />
					</div>
				</CardDetail>
			)
		}
		if (isError || !data) {
			return (
				<CardDetail
					title="Disponibilidad (Uptime)"
					icon={<Icon name="activity" className="h-5 w-5" />}
					headerAction={rangeSelector}
				>
					<div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-gray-500 dark:text-slate-400">
						<Icon name="alertTriangle" className="text-rojo h-6 w-6" />
						<p>No se pudo cargar el historial de disponibilidad.</p>
						<button
							type="button"
							onClick={() => refetch()}
							className="text-azul-700 dark:text-azul-400 cursor-pointer text-xs font-semibold underline"
						>
							Reintentar
						</button>
					</div>
				</CardDetail>
			)
		}
		if (data.totalMonitoredSeconds === 0) {
			return (
				<CardDetail
					title="Disponibilidad (Uptime)"
					icon={<Icon name="activity" className="h-5 w-5" />}
					headerAction={rangeSelector}
				>
					<p className="py-6 text-center text-sm text-gray-500 dark:text-slate-400">
						Sin historial monitoreado en el período seleccionado.
					</p>
				</CardDetail>
			)
		}
		const health = getUptimeHealthConfig(data.uptimePercentage)
		return (
			<div className="space-y-4">
				<CardDetail
					title="Resumen de Disponibilidad"
					icon={<Icon name="activity" className="h-5 w-5" />}
					headerAction={rangeSelector}
					classNameContent="space-y-5"
				>
					{/* KPI principal + barra de progreso */}
					<div className="space-y-2">
						<div className="flex items-baseline justify-between">
							<div className="flex items-center gap-2">
								<span className={cn('text-3xl font-bold', health.textClass)}>
									{data.uptimePercentage.toFixed(2)}%
								</span>
								<Badge variant={health.badgeVariant}>{health.label}</Badge>
							</div>
							<span className="text-xs text-gray-500 dark:text-slate-400">
								Total monitoreado:{' '}
								{formatDurationSeconds(data.totalMonitoredSeconds)}
							</span>
						</div>
						<Progress
							value={data.uptimePercentage}
							backgroundColor="bg-rojo/25"
							indicatorColor={health.indicatorClass}
							className="h-2.5"
						/>
					</div>
					{/* Métricas de tiempo */}
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
						<DetailItem
							label="Tiempo En Línea"
							value={formatDurationSeconds(data.totalOnlineSeconds)}
						/>
						<DetailItem
							label="Tiempo Fuera de Línea"
							value={formatDurationSeconds(data.totalOfflineSeconds)}
						/>
						<DetailItem label="Caídas Registradas" value={String(data.outagesCount)} />
					</div>
					{/* Barra timeline interactiva */}
					<UptimeTimelineBar
						from={data.from}
						to={data.to}
						outages={data.outages}
						totalOnlineSeconds={data.totalOnlineSeconds}
						totalMonitoredSeconds={data.totalMonitoredSeconds}
					/>
				</CardDetail>
				<CardDetail
					title={`Historial de Caídas (${data.outagesCount})`}
					icon={<Icon name="history" className="h-5 w-5" />}
				>
					<UptimeOutagesTable outages={data.outages} />
				</CardDetail>
			</div>
		)
	}
)
MonitoringUptimePanel.displayName = 'MonitoringUptimePanel'
