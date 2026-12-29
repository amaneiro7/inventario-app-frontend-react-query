import { memo } from 'react'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import { cn } from '@/shared/lib/utils'
import { Icon } from '@/shared/ui/icon/Icon'
import { Input } from '@/shared/ui/Input/Input'
import { PORTAL_STATUS_FILTERS } from '../constants/portalTicketFilters'

interface PortalTicketsFiltersProps {
	statusFilter: TicketStatusEnum | ''
	searchInput: string
	onStatusChange: (status: TicketStatusEnum | '') => void
	onSearchChange: (value: string) => void
}

/**
 * Barra de filtros por estado y búsqueda libre para solicitudes del portal.
 */
export const PortalTicketsFilters = memo(
	({
		statusFilter,
		searchInput,
		onStatusChange,
		onSearchChange
	}: PortalTicketsFiltersProps) => {
		return (
			<div
				data-tour="portal-filters"
				className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
			>
				<fieldset className="flex flex-wrap gap-1.5">
					<legend className="sr-only">Filtrar solicitudes por estado</legend>
					{PORTAL_STATUS_FILTERS.map(filter => {
						const isActive = statusFilter === filter.value
						return (
							<button
								key={filter.value || 'ALL'}
								type="button"
								aria-pressed={isActive}
								onClick={() => onStatusChange(filter.value)}
								className={cn(
									'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
									isActive
										? 'border-azul bg-azul text-white dark:border-azul-400'
										: 'border-border bg-background hover:bg-muted'
								)}
							>
								{filter.label}
							</button>
						)
					})}
				</fieldset>

				<div className="w-full lg:w-64">
					<Input
						id="portal-tickets-search"
						name="search"
						type="search"
						label="Buscar solicitud"
						value={searchInput}
						placeholder="Código o asunto..."
						leftIcon={
							<Icon
								name="search"
								className="text-muted-foreground h-4 w-4"
								aria-hidden="true"
							/>
						}
						onChange={event => onSearchChange(event.target.value)}
					/>
				</div>
			</div>
		)
	}
)

PortalTicketsFilters.displayName = 'PortalTicketsFilters'
