import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { InventoryAuditDashboard } from '@/features/inventory-audit/ui/InventoryAuditDashboard'

const auditFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el módulo de auditoría de inventario."
	/>
)

export default function InventoryAudit() {
	return (
		<>
			<Seo
				title="Auditoría de Inventario"
				description="Detecta inconsistencias en estatus, asignaciones de empleados, periféricos vinculados y seriales duplicados."
			/>
			<DynamicBreadcrumb segments={['Activos', 'Auditoría de Inventario']} />
			<PageTitle title="Auditoría de Inventario" />
			<DetailsWrapper>
				<ErrorBoundary fallback={auditFallback}>
					<InventoryAuditDashboard />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
