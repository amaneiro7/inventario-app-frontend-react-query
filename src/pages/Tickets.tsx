import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { TicketsConsoleWorkspace } from '@/features/tickets/ui/TicketsConsoleWorkspace'

const ticketsFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar la Mesa de Ayuda y Tickets."
	/>
)

export default function Tickets() {
	return (
		<>
			<Seo
				title="Mesa de Ayuda y Tickets"
				description="Gestión multi-área de solicitudes de soporte, colas por unidad, aprobaciones y SLA."
			/>
			<DynamicBreadcrumb segments={['Logística y Soporte', 'Mesa de Ayuda y Tickets']} />
			<PageTitle title="Mesa de Ayuda y Tickets" />
			<DetailsWrapper>
				<ErrorBoundary fallback={ticketsFallback}>
					<TicketsConsoleWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
