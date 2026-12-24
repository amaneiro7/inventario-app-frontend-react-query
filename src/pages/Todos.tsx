import { TodoWorkspace } from '@/features/todo-management/ui/TodoWorkspace'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

export default function Todos() {
	return (
		<>
			<Seo
				title="Tareas y Pendientes (To-Do) | Soporte"
				description="Gestiona tareas privadas, colas de equipo por unidad, subtareas, checklist y lotes masivos por equipos o Excel."
			/>
			<DynamicBreadcrumb segments={['Soporte', 'Tareas (To-Do)']} />
			<PageTitle title="Gestión de Tareas (To-Do)" />
			<DetailsWrapper>
				<ErrorBoundary fallbackMessage="Ocurrió un error al cargar el módulo de tareas.">
					<TodoWorkspace />
				</ErrorBoundary>
			</DetailsWrapper>
		</>
	)
}
