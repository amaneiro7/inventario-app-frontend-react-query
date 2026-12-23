import { lazy, memo } from 'react'
import { useBrandDistribution } from '../model/useBrandDistribution'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { type ComputerDashboardDto } from '@/entities/devices/dashboard/domain/dto/ComputerDashboard.dto'
interface BrandDistributionProps {
	brandData: ComputerDashboardDto['brand']
}

const PieCard = lazy(() =>
	import('@/shared/ui/PieChart/PieCard').then(m => ({ default: m.PieCard }))
)

const QuantityByBrand = lazy(() =>
	import('./QuantityByBrand').then(m => ({ default: m.QuantityByBrand }))
)
const DistributionByQuantityModels = lazy(() =>
	import('./DistributionByQuantityModels').then(m => ({
		default: m.DistributionByQuantityModels
	}))
)

export const BrandDistribution = memo(({ brandData: data }: BrandDistributionProps) => {
	const { brandData, total } = useBrandDistribution({ data })
	return (
		<div className="grid grid-cols-[repeat(auto-fit,minmax(min(650px,100%),1fr))] gap-4">
			<ErrorBoundary
				fallbackMessage="Error al cargar la cantidad por marca."
			>
				<QuantityByBrand brandData={brandData} />
			</ErrorBoundary>

			<ErrorBoundary
				fallbackMessage="Error al cargar el gráfico de distribución por marca."
			>
				<PieCard
					data={brandData}
					desc="Distribución de equipos por marca"
					title="Marca"
					dataKey="count"
					total={total}
				/>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="Error al cargar la distribución por modelos."
			>
				<DistributionByQuantityModels brandData={brandData} />
			</ErrorBoundary>
		</div>
	)
})
