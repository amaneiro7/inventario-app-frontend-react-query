import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { TicketManagementWorkspace } from '@/features/ticket-management/ui/TicketManagementWorkspace'

const legacyTicketsFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el módulo legacy de tickets SharePoint."
	/>
)

export default function LegacyTickets() {
	return (
		<>
			<Seo
				title="Tickets SharePoint (Legacy)"
				description="Visualiza, filtra y exporta snapshots legacy de casos de SharePoint."
			/>
			<DynamicBreadcrumb segments={['Logística y Soporte', 'Tickets SharePoint (Legacy)']} />
			<PageTitle title="Tickets SharePoint (Legacy)" />
			<DetailsWrapper>
				<ErrorBoundary fallback={legacyTicketsFallback}>
					<TicketManagementWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
