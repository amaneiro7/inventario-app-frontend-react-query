import { lazy, Suspense } from 'react'
import { FileSpreadsheet, Laptop, Truck } from 'lucide-react'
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
		<div className="mx-auto max-w-6xl space-y-6 pb-8">
			<header className="space-y-1">
				<Typography variant="h1" color="azul" weight="bold" className="dark:text-azul-300">
					Formatos de Soporte Técnico
				</Typography>
				<Typography variant="p" color="gris" option="small">
					Genera e imprime los formatos oficiales de BNC autocompletando información desde
					el inventario y los usuarios registrados.
				</Typography>
			</header>

			<Tabs defaultValue="installation" className="w-full space-y-4">
				<TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-3">
					<TabsTrigger value="installation" className="gap-2 py-2">
						<Laptop className="h-4 w-4 shrink-0" />
						<span>Control de Instalación de Equipos</span>
					</TabsTrigger>
					<TabsTrigger value="transfer" className="gap-2 py-2">
						<Truck className="h-4 w-4 shrink-0" />
						<span>Traslado de Activos</span>
					</TabsTrigger>
					<TabsTrigger value="capacity" className="gap-2 py-2">
						<FileSpreadsheet className="h-4 w-4 shrink-0" />
						<span>Análisis de Capacidad</span>
					</TabsTrigger>
				</TabsList>

				<TabsContent value="installation">
					<InstallationControlTab />
				</TabsContent>

				<TabsContent value="transfer">
					<Suspense
						fallback={
							<div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
						}
					>
						<AssetTransferTab />
					</Suspense>
				</TabsContent>

				<TabsContent value="capacity">
					<Suspense
						fallback={
							<div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
						}
					>
						<CapacityAnalysisTab />
					</Suspense>
				</TabsContent>
			</Tabs>
		</div>
	)
}
