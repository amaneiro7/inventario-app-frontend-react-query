import { SupportFormatsHub } from '@/features/support-formats/ui/SupportFormatsHub'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

export default function SupportFormats() {
	return (
		<>
			<Seo
				title="Formatos de Soporte Técnico"
				description="Genera e imprime los formatos oficiales de soporte técnico autocompletando datos desde el inventario y personal."
			/>
			<DynamicBreadcrumb segments={['Formatos de Soporte']} />
			<PageTitle
				title="Formatos de Soporte Técnico"
				optionalText="Generación e impresión oficial de constancias, traslados y análisis"
			/>
			<DetailsWrapper>
				<SupportFormatsHub />
			</DetailsWrapper>
		</>
	)
}
