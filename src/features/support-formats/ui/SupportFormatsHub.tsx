import { lazy, Suspense } from 'react'
import { Icon } from '@/shared/ui/icon/Icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import Typography from '@/shared/ui/Typography'
import { InstallationControlTab } from './InstallationControlTab'

const AssetTransferTab = lazy(() =>
	import('./AssetTransferTab').then(m => ({ default: m.AssetTransferTab }))
)
const CapacityAnalysisTab = lazy(() =>
	import('./CapacityAnalysisTab').then(m => ({ default: m.CapacityAnalysisTab }))
)

export function SupportFormatsHub() {
	return (
		<div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
			<Typography variant="p" color="gris" option="small">
				Autocompleta información desde el inventario y los usuarios registrados, o ajusta
				los campos manualmente antes de imprimir.
			</Typography>

			<Tabs defaultValue="installation" className="w-full space-y-4">
				<TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-3">
					<TabsTrigger value="installation" className="gap-2 py-2">
						<Icon name="laptop" className="h-4 w-4 shrink-0" aria-hidden="true" />
						<span>Control de Instalación de Equipos</span>
					</TabsTrigger>
					<TabsTrigger value="transfer" className="gap-2 py-2">
						<Icon name="truck" className="h-4 w-4 shrink-0" aria-hidden="true" />
						<span>Traslado de Activos</span>
					</TabsTrigger>
					<TabsTrigger value="capacity" className="gap-2 py-2">
						<Icon name="fileSpreadsheet" className="h-4 w-4 shrink-0" aria-hidden="true" />
						<span>Análisis de Capacidad</span>
					</TabsTrigger>
				</TabsList>

				<TabsContent value="installation">
					<InstallationControlTab />
				</TabsContent>

				<TabsContent value="transfer">
					<Suspense
						fallback={
							<div className="bg-muted h-64 animate-pulse rounded-xl" />
						}
					>
						<AssetTransferTab />
					</Suspense>
				</TabsContent>

				<TabsContent value="capacity">
					<Suspense
						fallback={
							<div className="bg-muted h-64 animate-pulse rounded-xl" />
						}
					>
						<CapacityAnalysisTab />
					</Suspense>
				</TabsContent>
			</Tabs>
		</div>
	)
}
