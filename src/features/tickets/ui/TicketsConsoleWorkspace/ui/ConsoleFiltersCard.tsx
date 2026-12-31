import { lazy, Suspense } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import {
	TICKET_PRIORITY_LABELS,
	TICKET_SLA_STATUS_LABELS,
	TICKET_STATUS_LABELS,
	TicketPriorityEnum,
	TicketSlaStatusEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketCategoryDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { type SavedFilterValue } from '@/features/saved-filters/model/savedFiltersStorage'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { TablePrintReportButton } from '@/shared/ui/Table/TablePrintReportButton'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)
const UserCombobox = lazy(() =>
	import('@/entities/user/infra/ui/UserComboBox').then(m => ({
		default: m.UserCombobox
	}))
)

interface ConsoleFiltersCardProps {
	searchInput: string
	onSearchChange: (value: string) => void
	status: TicketStatusEnum | ''
	onStatusChange: (value: TicketStatusEnum | '') => void
	priority: TicketPriorityEnum | ''
	onPriorityChange: (value: TicketPriorityEnum | '') => void
	slaStatus: TicketSlaStatusEnum | ''
	onSlaStatusChange: (value: TicketSlaStatusEnum | '') => void
	areaId: string
	onAreaChange: (value: string) => void
	categoryId: string
	onCategoryChange: (value: string) => void
	assignedUnidadId: string
	onAssignedUnidadChange: (value: string) => void
	assignedToUserId: string
	onAssignedToUserChange: (value: string) => void
	areas: TicketAreaDto[]
	availableCategories: TicketCategoryDto[]
	canReadUnidades: boolean
	canReadUsers: boolean
	total: number
	isFetching: boolean
	isLoading: boolean
	hasActiveFilters: boolean
	onClearFilters: () => void
	savedFiltersQuery: Record<string, unknown>
	onApplySavedFilters: (filters: Record<string, SavedFilterValue>) => void
	canExportCsv: boolean
	onExportCsv: () => void
	onPrintReport: () => void
}

/**
 * Grilla de filtros de la consola de tickets y barra de conteo / limpieza.
 */
export const ConsoleFiltersCard = ({
	searchInput,
	onSearchChange,
	status,
	onStatusChange,
	priority,
	onPriorityChange,
	slaStatus,
	onSlaStatusChange,
	areaId,
	onAreaChange,
	categoryId,
	onCategoryChange,
	assignedUnidadId,
	onAssignedUnidadChange,
	assignedToUserId,
	onAssignedToUserChange,
	areas,
	availableCategories,
	canReadUnidades,
	canReadUsers,
	total,
	isFetching,
	isLoading,
	hasActiveFilters,
	onClearFilters,
	savedFiltersQuery,
	onApplySavedFilters,
	canExportCsv,
	onExportCsv,
	onPrintReport
}: ConsoleFiltersCardProps) => {
	return (
		<>
			<div
				data-tour="tickets-filters"
				className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
			>
				<Input
					id="console-tickets-search"
					name="search"
					type="search"
					label="Buscar ticket"
					placeholder="Código, asunto o solicitante..."
					value={searchInput}
					leftIcon={
						<Search className="text-muted-foreground h-4 w-4" aria-hidden="true" />
					}
					onChange={event => onSearchChange(event.target.value)}
				/>

				<FloatingSelect
					id="console-filter-status"
					name="status"
					label="Estado"
					value={status}
					onChange={event => onStatusChange(event.target.value as TicketStatusEnum | '')}
				>
					<option value="">Todos los estados</option>
					{Object.values(TicketStatusEnum).map(s => (
						<option key={s} value={s}>
							{TICKET_STATUS_LABELS[s]}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="console-filter-priority"
					name="priority"
					label="Prioridad"
					value={priority}
					onChange={event =>
						onPriorityChange(event.target.value as TicketPriorityEnum | '')
					}
				>
					<option value="">Todas las prioridades</option>
					{Object.values(TicketPriorityEnum).map(p => (
						<option key={p} value={p}>
							{TICKET_PRIORITY_LABELS[p]}
						</option>
					))}
				</FloatingSelect>

				<FloatingSelect
					id="console-filter-sla"
					name="slaStatus"
					label="Estado SLA"
					value={slaStatus}
					onChange={event =>
						onSlaStatusChange(event.target.value as TicketSlaStatusEnum | '')
					}
				>
					<option value="">Todos los SLA</option>
					{Object.values(TicketSlaStatusEnum).map(s => (
						<option key={s} value={s}>
							{TICKET_SLA_STATUS_LABELS[s]}
						</option>
					))}
				</FloatingSelect>

				{areas.length > 0 && (
					<FloatingSelect
						id="console-filter-area"
						name="areaId"
						label="Área"
						value={areaId}
						onChange={event => onAreaChange(event.target.value)}
					>
						<option value="">Todas las áreas</option>
						{areas.map(area => (
							<option key={area.id} value={area.id}>
								{area.name}
							</option>
						))}
					</FloatingSelect>
				)}

				{availableCategories.length > 0 && (
					<FloatingSelect
						id="console-filter-category"
						name="categoryId"
						label="Categoría"
						value={categoryId}
						onChange={event => onCategoryChange(event.target.value)}
					>
						<option value="">Todas las categorías</option>
						{availableCategories.map(cat => (
							<option key={cat.id} value={cat.id}>
								{cat.name}
							</option>
						))}
					</FloatingSelect>
				)}

				{canReadUnidades && (
					<Suspense fallback={<InputFallback />}>
						<UnidadCombobox
							method="search"
							name="filterUnidadId"
							label="Unidad"
							value={assignedUnidadId}
							handleChange={(_n, val) => onAssignedUnidadChange(String(val ?? ''))}
						/>
					</Suspense>
				)}

				{canReadUsers && (
					<Suspense fallback={<InputFallback />}>
						<UserCombobox
							name="filterUserId"
							label="Agente"
							value={assignedToUserId}
							handleChange={(_n, val) => onAssignedToUserChange(String(val ?? ''))}
						/>
					</Suspense>
				)}
			</div>

			<SavedFiltersBar
				scope="tickets-console"
				routePath="/tickets"
				query={savedFiltersQuery}
				onApply={onApplySavedFilters}
			/>

			<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
				<span className="text-muted-foreground">
					<strong className="text-foreground">{total}</strong> ticket(s) encontrado(s)
					{isFetching && !isLoading ? ' · Actualizando...' : ''}
				</span>
				<div className="flex flex-wrap items-center gap-2">
					<TableExportCsvButton
						disabled={!canExportCsv}
						onClick={onExportCsv}
						title="Exportar tickets visibles a CSV"
					/>
					<TablePrintReportButton
						disabled={!canExportCsv}
						onClick={onPrintReport}
						title="Imprimir o guardar tickets visibles en PDF"
					/>
					{hasActiveFilters && (
						<button
							type="button"
							onClick={onClearFilters}
							className="text-azul dark:text-azul-300 inline-flex items-center gap-1 font-medium hover:underline"
						>
							<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
							Limpiar filtros
						</button>
					)}
				</div>
			</div>
		</>
	)
}
