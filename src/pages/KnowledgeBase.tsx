import { KnowledgeBaseWorkspace } from '@/features/knowledge-base/ui/KnowledgeBaseWorkspace'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

const kbFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el módulo de Base de Conocimiento."
	/>
)

export default function KnowledgeBase() {
	return (
		<>
			<Seo
				title="Base de Conocimiento"
				description="Consulta y administra manuales técnicos en Markdown/PDF y errores conocidos (KEDB)."
			/>
			<DynamicBreadcrumb segments={['Logística y Soporte', 'Base de Conocimiento']} />
			<PageTitle title="Base de Conocimiento" />
			<DetailsWrapper>
				<ErrorBoundary fallback={kbFallback}>
					<KnowledgeBaseWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
