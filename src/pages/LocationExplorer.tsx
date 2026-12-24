import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { LocationExplorerWorkspace } from '@/features/location-explorer/ui/LocationExplorerWorkspace'

export default function LocationExplorer() {
	return (
		<>
			<Seo
				title="Explorador por Ubicaciones | Inventario"
				description="Explora la jerarquía de ubicaciones tipo árbol y consulta los equipos asignados por hostname."
			/>
			<DynamicBreadcrumb
				segments={[{ label: 'Listas', href: '/list' }, 'Explorador por Ubicaciones']}
			/>
			<PageTitle title="Explorador por Ubicaciones" />
			<DetailsWrapper>
				<ErrorBoundary fallbackMessage="Ocurrió un error al cargar el explorador de ubicaciones.">
					<LocationExplorerWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
