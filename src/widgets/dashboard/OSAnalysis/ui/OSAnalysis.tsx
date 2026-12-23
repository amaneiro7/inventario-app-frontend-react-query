import { lazy, memo } from 'react'
import { MapPin } from 'lucide-react'
import { useOperatingSystemAnalysis } from '../model/useOperatingSystemAnalysis'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { type ComputerDashboardDto } from '@/entities/devices/dashboard/domain/dto/ComputerDashboard.dto'

const PieCard = lazy(() =>
	import('@/shared/ui/PieChart/PieCard').then(m => ({ default: m.PieCard }))
)

const QuantityByOSArq = lazy(() =>
	import('./QuantityByOSArq').then(m => ({ default: m.QuantityByOSArq }))
)

interface OSAnalysisProps {
	data: ComputerDashboardDto['operatingSystem']
}
export const OSAnalysis: React.FC<OSAnalysisProps> = memo(({ data }) => {
	const { arqData, barHeight, prepareGroupedBarData, totalArq, totalOperatingSystem } =
		useOperatingSystemAnalysis({ data })

	return (
		<>
			<div className="grid grid-cols-[repeat(auto-fit,minmax(min(550px,100%),1fr))] gap-4">
				<ErrorBoundary
					fallbackMessage="Error al cargar la distribución de sistemas operativos."
				>
					<PieCard
						data={data}
						total={totalOperatingSystem}
						title="Distribución de Sistemas Operativos"
						desc="Proporción de equipos por sistema operativo instalado"
						dataKey="count"
						icon={<MapPin className="mx-auto mb-2 h-12 w-12 opacity-20" />}
					/>
				</ErrorBoundary>
				<ErrorBoundary
					fallbackMessage="Error al cargar la distribución por arquitectura de S.O."
				>
					<PieCard
						data={arqData}
						total={totalArq}
						title="Distribución por Arquitectura de Sistemas Operativos"
						desc="Proporción de sistemas operativos según su arquitectura"
						dataKey="count"
						icon={<MapPin className="mx-auto mb-2 h-12 w-12 opacity-20" />}
					/>
				</ErrorBoundary>
				<ErrorBoundary
					fallbackMessage="Error al cargar la cantidad por arquitectura de S.O."
				>
					<QuantityByOSArq
						arqData={arqData}
						barHeight={barHeight}
						prepareGroupedBarData={prepareGroupedBarData}
					/>
				</ErrorBoundary>
			</div>
		</>
	)
})
