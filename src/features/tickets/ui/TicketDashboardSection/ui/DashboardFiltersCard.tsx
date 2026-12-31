import { lazy, Suspense } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import type { SlaJobRunResultDto } from '@/entities/ticket/domain/ticket.types'
import type { TicketAreaDto } from '@/entities/ticket/domain/ticketCatalog.types'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { TablePrintReportButton } from '@/shared/ui/Table/TablePrintReportButton'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

interface DashboardFiltersCardProps {
	canRunJobs: boolean
	canReadUnidades: boolean
	isFetching: boolean
	isLoading: boolean
	isRunningSlaJob: boolean
	onRunSlaJob: () => void
	from: string
	onFromChange: (value: string) => void
	to: string
	onToChange: (value: string) => void
	areaId: string
	onAreaChange: (value: string) => void
	assignedUnidadId: string
	onAssignedUnidadChange: (value: string) => void
	areas: TicketAreaDto[]
	hasFilters: boolean
	onClearFilters: () => void
	canExportCsv: boolean
	onExportCsv: () => void
	onPrintReport: () => void
	lastJobResult: SlaJobRunResultDto | null
}

/**
 * Encabezado y filtros del dashboard SLA, CSAT y FCR, incluyendo la ejecución
 * manual del evaluador SLA y el resumen de su último resultado.
 */
export const DashboardFiltersCard = ({
	canRunJobs,
	canReadUnidades,
	isFetching,
	isLoading,
	isRunningSlaJob,
	onRunSlaJob,
	from,
	onFromChange,
	to,
	onToChange,
	areaId,
	onAreaChange,
	assignedUnidadId,
	onAssignedUnidadChange,
	areas,
	hasFilters,
	onClearFilters,
	canExportCsv,
	onExportCsv,
	onPrintReport,
	lastJobResult
}: DashboardFiltersCardProps) => {
	return (
		<Card>
			<CardContent className="space-y-4 p-5">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="text-foreground text-base font-semibold">
							Dashboard SLA, CSAT y FCR
						</h2>
						<p className="text-muted-foreground text-xs">
							Métricas operativas por período, área y unidad.
							{isFetching && !isLoading ? ' · Actualizando...' : ''}
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<TableExportCsvButton
							disabled={!canExportCsv}
							onClick={onExportCsv}
							title="Exportar resumen SLA a CSV"
						/>
						<TablePrintReportButton
							disabled={!canExportCsv}
							onClick={onPrintReport}
							title="Imprimir o guardar resumen SLA en PDF"
						/>
						{canRunJobs && (
							<Button
								type="button"
								color="orange"
								size="content"
								buttonSize="small"
								text={
									isRunningSlaJob
										? 'Evaluando SLA...'
										: 'Ejecutar evaluador SLA y autocierre'
								}
								disabled={isRunningSlaJob}
								onClick={onRunSlaJob}
								icon={
									isRunningSlaJob ? (
										<CircleSpinningIcon width={14} />
									) : (
										<Play className="h-3.5 w-3.5" aria-hidden />
									)
								}
							/>
						)}
					</div>
				</div>

				<div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<div className="space-y-1">
						<label
							htmlFor="dash-from"
							className="text-muted-foreground block text-xs font-medium"
						>
							Desde
						</label>
						<input
							id="dash-from"
							type="date"
							value={from}
							onChange={event => onFromChange(event.target.value)}
							className="border-border bg-background text-foreground h-9 w-full rounded-lg border px-2.5 text-xs"
						/>
					</div>
					<div className="space-y-1">
						<label
							htmlFor="dash-to"
							className="text-muted-foreground block text-xs font-medium"
						>
							Hasta
						</label>
						<input
							id="dash-to"
							type="date"
							value={to}
							onChange={event => onToChange(event.target.value)}
							className="border-border bg-background text-foreground h-9 w-full rounded-lg border px-2.5 text-xs"
						/>
					</div>
					<div className="space-y-1">
						<label
							htmlFor="dash-area"
							className="text-muted-foreground block text-xs font-medium"
						>
							Área
						</label>
						<select
							id="dash-area"
							value={areaId}
							onChange={event => onAreaChange(event.target.value)}
							className="border-border bg-background text-foreground h-9 w-full rounded-lg border px-2.5 text-xs font-medium"
						>
							<option value="">Todas las áreas</option>
							{areas.map(area => (
								<option key={area.id} value={area.id}>
									{area.name}
								</option>
							))}
						</select>
					</div>
					{canReadUnidades && (
						<Suspense fallback={<InputFallback />}>
							<UnidadCombobox
								method="search"
								name="dashUnidadId"
								label="Unidad"
								value={assignedUnidadId}
								handleChange={(_n, val) => onAssignedUnidadChange(String(val ?? ''))}
							/>
						</Suspense>
					)}
				</div>

				{hasFilters && (
					<div className="flex justify-end">
						<button
							type="button"
							onClick={onClearFilters}
							className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
						>
							<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
							Limpiar filtros
						</button>
					</div>
				)}

				{lastJobResult && (
					<div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs">
						<span className="font-semibold text-emerald-800 dark:text-emerald-300">
							Última evaluación SLA:
						</span>
						<span>Revisados: {lastJobResult.evaluatedSla}</span>
						<span>En riesgo: {lastJobResult.transitionedToAtRisk}</span>
						<span>Vencidos: {lastJobResult.transitionedToBreached}</span>
						<span>Autocerrados: {lastJobResult.autoClosed}</span>
						<span>
							Errores:{' '}
							{Array.isArray(lastJobResult.errors)
								? lastJobResult.errors.length
								: lastJobResult.errors}
						</span>
					</div>
				)}
			</CardContent>
		</Card>
	)
}
