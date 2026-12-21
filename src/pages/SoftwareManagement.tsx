import { SoftwareWorkspace } from '@/features/software-management/ui/SoftwareWorkspace'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

const softwareFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el módulo de gestión de software."
	/>
)

export default function SoftwareManagement() {
	return (
		<>
			<Seo
				title="Gestión de Software y Licencias"
				description="Administra el catálogo de aplicaciones aprobadas, licencias corporativas y asignaciones a equipos y usuarios."
			/>
			<DynamicBreadcrumb segments={['Activos', 'Software y Licencias']} />
			<PageTitle title="Gestión de Software y Licencias" />
			<DetailsWrapper>
				<ErrorBoundary fallback={softwareFallback}>
					<SoftwareWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
