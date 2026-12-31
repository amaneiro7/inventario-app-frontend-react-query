import { memo } from 'react'
import { Loading } from '@/shared/ui/Loading'
import { useTicketDashboardSection } from './model/useTicketDashboardSection'
import { DashboardBreakdownsGrid } from './ui/DashboardBreakdownsGrid'
import { DashboardFiltersCard } from './ui/DashboardFiltersCard'
import { DashboardKpiGrid } from './ui/DashboardKpiGrid'
import {
	exportTicketDashboardCsv,
	printTicketDashboardReport
} from './utils/exportTicketDashboardCsv'

export const TicketDashboardSection = memo(() => {
	const {
		canRunJobs,
		canReadUnidades,
		from,
		setFrom,
		to,
		setTo,
		areaId,
		setAreaId,
		assignedUnidadId,
		setAssignedUnidadId,
		hasFilters,
		clearFilters,
		areas,
		data,
		isLoading,
		isFetching,
		lastJobResult,
		isRunningSlaJob,
		handleRunSlaJob
	} = useTicketDashboardSection()

	return (
		<div className="space-y-5">
			<DashboardFiltersCard
				canRunJobs={canRunJobs}
				canReadUnidades={canReadUnidades}
				isFetching={isFetching}
				isLoading={isLoading}
				isRunningSlaJob={isRunningSlaJob}
				onRunSlaJob={handleRunSlaJob}
				from={from}
				onFromChange={setFrom}
				to={to}
				onToChange={setTo}
				areaId={areaId}
				onAreaChange={setAreaId}
				assignedUnidadId={assignedUnidadId}
				onAssignedUnidadChange={setAssignedUnidadId}
				areas={areas}
				hasFilters={hasFilters}
				onClearFilters={clearFilters}
				canExportCsv={Boolean(data) && !isLoading}
				onExportCsv={() => {
					if (data) exportTicketDashboardCsv(data)
				}}
				onPrintReport={() => {
					if (data) printTicketDashboardReport(data)
				}}
				lastJobResult={lastJobResult}
			/>

			{isLoading || !data ? (
				<div className="py-12">
					<Loading />
				</div>
			) : (
				<>
					<DashboardKpiGrid data={data} />
					<DashboardBreakdownsGrid data={data} />
				</>
			)}
		</div>
	)
})

TicketDashboardSection.displayName = 'TicketDashboardSection'
