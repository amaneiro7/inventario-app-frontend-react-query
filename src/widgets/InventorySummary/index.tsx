import { memo } from 'react'
import { useGetGeneralDashboard } from '@/entities/devices/dashboard/infra/hooks/useGetGeneralDashboard'
import { StatCard } from '../StatCard'
import { CountUpComponent } from '@/shared/ui/CountUpComponent'

export const InventorySummary = memo(() => {
	const { generalDashboard } = useGetGeneralDashboard()
	const countDuration: number = 2
	return (
		<div className="@container w-full min-w-0">
			<div className="@t-sm:grid-cols-2 @t-lg:grid-cols-3 @t-1xl:grid-cols-5 grid grid-cols-1 gap-4">
			<StatCard
				title="Computadoras"
				value={
					<CountUpComponent
						end={generalDashboard?.totalComputer ?? 0}
						duration={countDuration}
						separator="."
					/>
				}
				iconName="laptop"
				color="orange"
				description="Total de computadoras en inventario"
			/>
			<StatCard
				title="Pantallas"
				value={
					<CountUpComponent
						end={generalDashboard?.totalScreens ?? 0}
						duration={countDuration}
						separator="."
					/>
				}
				iconName="monitor"
				color="blue"
				description="Total de monitores y televisores"
			/>
			<StatCard
				title="Usuarios"
				value={
					<CountUpComponent
						end={generalDashboard?.totalActiveUsers ?? 0}
						duration={countDuration}
						separator="."
					/>
				}
				iconName="user"
				color="green"
				description="Usuarios Activos"
			/>
			<StatCard
				title="Agencias"
				value={
					<CountUpComponent
						end={generalDashboard?.totalAgencies ?? 0}
						duration={countDuration}
						separator="."
					/>
				}
				iconName="home"
				color="yellow"
				description="Agencias activas registradas"
			/>
			<StatCard
				title="Torres Administrativas"
				value={
					<CountUpComponent
						end={generalDashboard?.totalAdministrativeSites ?? 0}
						duration={countDuration}
						separator="."
					/>
				}
				iconName="building2"
				color="violet"
				description="Torres administraticas registradas"
			/>
			</div>
		</div>
	)
})
