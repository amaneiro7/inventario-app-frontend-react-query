import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { Icon } from '@/shared/ui/icon/Icon'

interface TodoKpiGridProps {
	totalAccessible: number
	isLoadingAccessible: boolean
	totalPending: number
	isLoadingPending: boolean
	totalTeamQueue: number
	isLoadingTeamQueue: boolean
	totalBatches: number
	isLoadingBatches: boolean
}

export function TodoKpiGrid({
	totalAccessible,
	isLoadingAccessible,
	totalPending,
	isLoadingPending,
	totalTeamQueue,
	isLoadingTeamQueue,
	totalBatches,
	isLoadingBatches
}: TodoKpiGridProps) {
	return (
		<section data-tour="todo-kpis" aria-label="Indicadores de tareas">
			<h2 className="sr-only">Indicadores generales de tareas</h2>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<BasicStatCard
					title="Tareas accesibles"
					value={totalAccessible}
					desc="Privadas, equipo y asignadas"
					loading={isLoadingAccessible}
					icon={
						<Icon
							name="list"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4"
						/>
					}
				/>
				<BasicStatCard
					title="Pendientes"
					value={totalPending}
					desc="Por iniciar o retomar"
					loading={isLoadingPending}
					icon={
						<Icon
							name="clock"
							aria-hidden="true"
							className="h-4 w-4 text-amber-600"
						/>
					}
				/>
				<BasicStatCard
					title="Cola de equipo"
					value={totalTeamQueue}
					desc="Tareas compartidas por unidad"
					loading={isLoadingTeamQueue}
					icon={
						<Icon
							name="users"
							aria-hidden="true"
							className="h-4 w-4 text-emerald-600"
						/>
					}
				/>
				<BasicStatCard
					title="Lotes masivos"
					value={totalBatches}
					desc="Despliegues por equipos o Excel"
					loading={isLoadingBatches}
					icon={
						<Icon
							name="package"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4"
						/>
					}
				/>
			</div>
		</section>
	)
}
