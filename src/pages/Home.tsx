import { lazy, Suspense } from 'react'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import Typography from '@/shared/ui/Typography'

import { QuickActions } from '@/widgets/QuickAccess'
import { WelcomeHero } from '@/widgets/WelcomeHero'
import { InventorySummary } from '@/widgets/InventorySummary'
import { RecentActivities } from '@/widgets/RecentActivities'

const InventoryChart = lazy(() =>
	import('@/widgets/InventoryChart').then(m => ({ default: m.InventoryChart }))
)
const InventoryDistribution = lazy(() =>
	import('@/widgets/InventoryDistribution').then(m => ({ default: m.InventoryDistribution }))
)
const InventoryStatus = lazy(() =>
	import('@/widgets/InventoryStatus').then(m => ({ default: m.InventoryStatus }))
)

export default function Home() {
	return (
		<div className="mb-6 space-y-6">
			{/* Secccion del Hero */}
			<WelcomeHero />
			{/* Seccion de los cuadros del balance del inventario */}
			<section className="fade-in">
				<Typography variant="h1" weight="semibold" className="mb-4">
					Resumen de inventario
				</Typography>
				<ErrorBoundary
					fallbackMessage="Error al cargar el resumen del inventario."
				>
					<InventorySummary />
				</ErrorBoundary>
			</section>
			{/* Seccion de los Acciones rápidas */}
			<QuickActions />
			<section className="fade-in grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* Seccion Cuadro de modificaciones por mes */}
				<ErrorBoundary
					fallbackMessage="Error al cargar el gráfico de inventario."
				>
					<Suspense
						fallback={
							<div className="animate-pulse-medium bg-muted min-h-140 w-full rounded-xl" />
						}
					>
						<InventoryChart />
					</Suspense>
				</ErrorBoundary>
				{/* Actividad reciente */}
				<ErrorBoundary
					fallbackMessage="Error al cargar las actividades recientes."
				>
					<RecentActivities />
				</ErrorBoundary>
			</section>

			<section className="fade-in grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* Seccion de Estado de inventario */}
				<ErrorBoundary
					fallbackMessage="Error al cargar el estado del inventario."
				>
					<Suspense
						fallback={
							<div className="animate-pulse-medium bg-muted min-h-140 w-full rounded-xl" />
						}
					>
						<InventoryStatus />
					</Suspense>
				</ErrorBoundary>
				{/* Seccion de Distribución de inventario */}
				<ErrorBoundary
					fallbackMessage="Error al cargar la distribución del inventario."
				>
					<Suspense
						fallback={
							<div className="animate-pulse-medium bg-muted min-h-140 w-full rounded-xl" />
						}
					>
						<InventoryDistribution />
					</Suspense>
				</ErrorBoundary>
			</section>
		</div>
	)
}
