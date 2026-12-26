import { DeviceImportWorkspace } from '@/features/device-import/ui/DeviceImportWorkspace'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

const importFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el módulo de importación masiva de equipos."
	/>
)

export default function DeviceImport() {
	return (
		<>
			<Seo
				title="Importación Masiva de Equipos"
				description="Carga archivos Excel, resuelve alias de catálogos y sincroniza equipos de inventario en lote."
			/>
			<DynamicBreadcrumb segments={['Activos', 'Importación Masiva']} />
			<PageTitle title="Importación Masiva de Equipos" />
			<DetailsWrapper>
				<ErrorBoundary fallback={importFallback}>
					<DeviceImportWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
