import { memo } from 'react'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { Icon } from '@/shared/ui/icon/Icon'
import { CountUpComponent } from '@/shared/ui/CountUpComponent'

interface MonitoringData {
	total: number
	online: number
	offline: number
}

interface MonitoringSummaryProps {
	data: MonitoringData | null | undefined
	isError: boolean
	isLoading: boolean
	dataUpdatedAt: number
	isFetching: boolean
	error: Error | null
}

export const MonitoringSummary = memo(
	({ data, dataUpdatedAt, isError, isFetching, isLoading, error }: MonitoringSummaryProps) => {
		// Si hay un error, mostramos un estado de error dentro de las tarjetas para no romper la UI.
		if (isError) {
			return (
				<section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					<BasicStatCard
						title="Error"
						icon={<Icon name="alertTriangle" className="text-rojo-500 h-4 w-4" />}
						value="Fallo"
						desc={error?.message ?? 'No se pudieron cargar los datos.'}
						error
					/>
					<BasicStatCard title="Conexiones Activas" value="-" error />
					<BasicStatCard title="Conexiones Inactivas" value="-" error />
					<BasicStatCard title="Última Actualización" value="-" error />
				</section>
			)
		}

		const total = data?.total ?? 0
		const online = data?.online ?? 0
		const offline = data?.offline ?? 0

		const totalOnlinePercentage = total > 0 ? ((online / total) * 100).toFixed(0) : '0'
		const totalOfflinePercentage = total > 0 ? ((offline / total) * 100).toFixed(0) : '0'

		return (
			<section
				className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
				aria-label="Resumen del Estado de la Conectividad de la Red"
			>
				<BasicStatCard
					title="Total de Conexiones"
					className="min-w-0"
					icon={
						<Icon
							name="server"
							className="h-4 w-4 text-gray-600 dark:text-slate-300"
							aria-hidden="true"
						/>
					}
					value={<CountUpComponent end={total} duration={1.5} separator="." />}
					desc="Conexiones de red registradas y monitoreadas."
					loading={isLoading}
				/>
				<BasicStatCard
					title="Conexiones Activas"
					className="min-w-0"
					icon={<Icon name="wifi" className="text-verde h-4 w-4" aria-hidden="true" />}
					value={<CountUpComponent end={online} duration={1.5} separator="." />}
					desc={`${totalOnlinePercentage}% del total`}
					loading={isLoading}
				/>
				<BasicStatCard
					title="Conexiones Inactivas"
					className="min-w-0"
					icon={<Icon name="wifiOff" className="text-rojo h-4 w-4" aria-hidden="true" />}
					value={<CountUpComponent end={offline} duration={1.5} separator="." />}
					desc={`${totalOfflinePercentage}% del total`}
					loading={isLoading}
				/>
				<BasicStatCard
					title="Última Actualización"
					className="min-w-0"
					icon={
						<Icon
							name="activity"
							className="h-4 w-4 text-gray-500 dark:text-slate-400"
							aria-hidden="true"
						/>
					}
					value={dataUpdatedAt ? formatDateTime(dataUpdatedAt) : 'N/A'}
					desc={
						isFetching ? 'Actualizando ahora...' : 'Datos actualizados en tiempo real.'
					}
					loading={isLoading}
				/>
			</section>
		)
	}
)
