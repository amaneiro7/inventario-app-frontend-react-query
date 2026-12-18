import { ModuleDirectory } from '@/shared/ui/ModuleDirectory'

const Dashboards = () => (
	<ModuleDirectory
		accent="indigo"
		emptyMessage="No hay dashboards disponibles para tu perfil de usuario."
		searchPlaceholder="Buscar dashboard..."
	/>
)

export default Dashboards
