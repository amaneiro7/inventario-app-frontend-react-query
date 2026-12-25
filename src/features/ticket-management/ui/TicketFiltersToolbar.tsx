import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { type TicketDatasetResult } from '../api/ticketDataSource'

interface TicketFiltersToolbarProps {
	sourceType: TicketDatasetResult['meta']['sourceType']
	sourceLabel: string
	totalTicketsCount: number
	filteredTicketsCount: number
	search: string
	statusFilter: string
	priorityFilter: string
	groupFilter: string
	onlyOverdue: boolean
	hasActiveFilters: boolean
	filterOptions: {
		statuses: string[]
		priorities: string[]
		groups: string[]
	}
	onSnapshotFilesChange: (event: React.ChangeEvent<HTMLInputElement>) => void
	onResetToSample: () => void
	onExportCsv: () => void
	onSearchChange: (value: string) => void
	onStatusChange: (value: string) => void
	onPriorityChange: (value: string) => void
	onGroupChange: (value: string) => void
	onOnlyOverdueChange: (checked: boolean) => void
	onResetFilters: () => void
}

export function TicketFiltersToolbar({
	sourceType,
	sourceLabel,
	totalTicketsCount,
	filteredTicketsCount,
	search,
	statusFilter,
	priorityFilter,
	groupFilter,
	onlyOverdue,
	hasActiveFilters,
	filterOptions,
	onSnapshotFilesChange,
	onResetToSample,
	onExportCsv,
	onSearchChange,
	onStatusChange,
	onPriorityChange,
	onGroupChange,
	onOnlyOverdueChange,
	onResetFilters
}: TicketFiltersToolbarProps) {
	return (
		<DetailsBoxWrapper>
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div className="space-y-1">
					<div className="flex flex-wrap items-center gap-2">
						<Icon
							name="chipboardList"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-5 w-5"
						/>
						<h2 className="text-foreground text-base font-semibold">
							Bandeja de casos SharePoint
						</h2>
						<Badge
							variant={sourceType === 'sample' ? 'warning-soft' : 'info-soft'}
							size="sm"
						>
							{sourceLabel}
						</Badge>
						<Badge variant="neutral" size="sm">
							{filteredTicketsCount} resultados
						</Badge>
					</div>
					<p className="text-muted-foreground text-xs">
						Puedes cargar un snapshot local (
						<code className="font-mono">Items.json</code> y opcionalmente{' '}
						<code className="font-mono">users.json</code> /{' '}
						<code className="font-mono">Groups.json</code>) sin recargar credenciales ni
						inflar el bundle.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<label className="border-azul-200 bg-card text-azul hover:bg-azul hover:text-white dark:border-slate-700 dark:text-azul-300 dark:hover:bg-azul-700 inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium shadow-xs transition-colors">
						<Icon name="database" aria-hidden="true" className="h-3.5 w-3.5" />
						<span>Cargar JSON(s)</span>
						<input
							type="file"
							accept=".json,application/json"
							multiple
							aria-label="Cargar archivos JSON de tickets"
							onChange={onSnapshotFilesChange}
							className="sr-only"
						/>
					</label>

					{sourceType !== 'sample' && (
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="medium"
							text="Usar muestra"
							onClick={onResetToSample}
						/>
					)}

					<Button
						type="button"
						color="green"
						size="content"
						buttonSize="medium"
						text="Exportar CSV"
						disabled={filteredTicketsCount === 0}
						onClick={onExportCsv}
						icon={<Icon name="scrollText" aria-hidden="true" className="h-4 w-4" />}
					/>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<CompactInput
					id="tickets-search"
					type="search"
					label="Buscar ticket"
					placeholder="ID, solicitante, zona o descripción..."
					value={search}
					onChange={onSearchChange}
				/>

				<FloatingSelect
					id="tickets-status"
					label="Estatus"
					value={statusFilter}
					onChange={event => onStatusChange(event.target.value)}
				>
					<option value="all">Todos ({totalTicketsCount})</option>
					{filterOptions.statuses.map(status => (
						<option key={status} value={status}>
							{status}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="tickets-priority"
					label="Prioridad"
					value={priorityFilter}
					onChange={event => onPriorityChange(event.target.value)}
				>
					<option value="all">Todas</option>
					{filterOptions.priorities.map(priority => (
						<option key={priority} value={priority}>
							{priority}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="tickets-group"
					label="Grupo / Gerencia"
					value={groupFilter}
					onChange={event => onGroupChange(event.target.value)}
				>
					<option value="all">Todos</option>
					{filterOptions.groups.map(group => (
						<option key={group} value={group}>
							{group}
						</option>
					))}
				</FloatingSelect>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
				<label className="text-foreground inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
					<input
						type="checkbox"
						checked={onlyOverdue}
						onChange={event => onOnlyOverdueChange(event.target.checked)}
						className="accent-azul-700 h-4 w-4 rounded"
					/>
					<span>Mostrar solo casos con SLA vencido</span>
				</label>

				{hasActiveFilters && (
					<Button
						type="button"
						color="gray"
						size="content"
						buttonSize="small"
						text="Limpiar filtros"
						onClick={onResetFilters}
					/>
				)}
			</div>
		</DetailsBoxWrapper>
	)
}
