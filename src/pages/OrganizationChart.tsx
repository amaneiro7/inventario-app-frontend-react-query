import { OrganizationChartWorkspace } from '@/features/organization-chart/ui/OrganizationChartWorkspace'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

export default function OrganizationChart() {
	return (
		<>
			<Seo
				title="Organigrama Empresarial | Organización"
				description="Visualiza la jerarquía de unidades organizacionales, cargos asociados y personal asignado."
			/>
			<DynamicBreadcrumb
				segments={[{ label: 'Listas', href: '/list' }, 'Organigrama Empresarial']}
			/>
			<PageTitle title="Organigrama Empresarial" />
			<DetailsWrapper>
				<ErrorBoundary fallbackMessage="Ocurrió un error al cargar el organigrama empresarial.">
					<OrganizationChartWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
