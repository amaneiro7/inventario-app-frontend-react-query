import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { TicketManagementWorkspace } from '@/features/ticket-management/ui/TicketManagementWorkspace'

const ticketsFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el módulo de gestión de tickets."
	/>
)

export default function Tickets() {
	return (
		<>
			<Seo
				title="Gestor de Tickets"
				description="Visualiza, filtra y exporta snapshots de casos de SharePoint de forma ágil y segura."
			/>
			<DynamicBreadcrumb segments={['Logística y Soporte', 'Gestor de Tickets']} />
			<PageTitle title="Gestor de Tickets" />
			<DetailsWrapper>
				<ErrorBoundary fallback={ticketsFallback}>
					<TicketManagementWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
