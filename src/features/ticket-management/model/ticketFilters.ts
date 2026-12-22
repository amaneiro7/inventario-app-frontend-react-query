import { escapeCsvCell } from '@/features/device-bulk-actions/model/exportSelectedDevicesCsv'
import { formatTicketDate } from './ticketMapper'
import {
	type TicketFiltersState,
	type TicketRecord,
	type TicketSummary
} from './ticketTypes'

/**
 * Filtra tickets por búsqueda libre, estatus, prioridad, departamento y SLA vencido.
 */
export function filterTickets(
	tickets: readonly TicketRecord[],
	filters: TicketFiltersState
): TicketRecord[] {
	const needle = filters.search.trim().toLowerCase()

	return tickets.filter(ticket => {
		if (filters.status !== 'all' && ticket.status !== filters.status) {
			return false
		}
		if (filters.priority !== 'all' && ticket.priority !== filters.priority) {
			return false
		}
		if (filters.groupName !== 'all' && ticket.groupName !== filters.groupName) {
			return false
		}
		if (filters.onlyOverdue && !ticket.isOverdue) {
			return false
		}
		if (!needle) return true

		return (
			String(ticket.id).includes(needle) ||
			ticket.requesterName.toLowerCase().includes(needle) ||
			ticket.title.toLowerCase().includes(needle) ||
			ticket.locationZone.toLowerCase().includes(needle) ||
			ticket.assignedToName.toLowerCase().includes(needle) ||
			ticket.groupName.toLowerCase().includes(needle) ||
			ticket.description.toLowerCase().includes(needle)
		)
	})
}

/**
 * Calcula los indicadores clave de la bandeja de tickets.
 */
export function summarizeTickets(tickets: readonly TicketRecord[]): TicketSummary {
	let open = 0
	let closed = 0
	let overdue = 0
	let highPriority = 0

	for (const ticket of tickets) {
		if (ticket.isClosed) closed += 1
		else open += 1

		if (ticket.isOverdue) overdue += 1

		const p = ticket.priority.toLowerCase()
		if (p === 'alta' || p === 'urgente' || p === 'crítica' || p === 'critica') {
			highPriority += 1
		}
	}

	return {
		total: tickets.length,
		open,
		closed,
		overdue,
		highPriority
	}
}

/**
 * Extrae valores únicos ordenados alfabéticamente para los selectores de filtros.
 */
export function extractTicketFilterOptions(tickets: readonly TicketRecord[]): {
	statuses: string[]
	priorities: string[]
	groups: string[]
} {
	const statuses = new Set<string>()
	const priorities = new Set<string>()
	const groups = new Set<string>()

	for (const ticket of tickets) {
		if (ticket.status) statuses.add(ticket.status)
		if (ticket.priority) priorities.add(ticket.priority)
		if (ticket.groupName) groups.add(ticket.groupName)
	}

	const sorter = (a: string, b: string) => a.localeCompare(b, 'es')
	return {
		statuses: [...statuses].sort(sorter),
		priorities: [...priorities].sort(sorter),
		groups: [...groups].sort(sorter)
	}
}

const TICKETS_CSV_HEADERS = [
	'ID',
	'Solicitante',
	'Usuario',
	'Zona',
	'Grupo',
	'Asignado a',
	'Prioridad',
	'Estatus',
	'Vencido',
	'Fecha creación',
	'Fecha límite',
	'Fecha culminación',
	'Descripción',
	'Comentarios'
] as const

/**
 * Construye contenido CSV seguro (UTF-8 BOM + mitigación formula injection) de tickets.
 */
export function buildTicketsCsv(tickets: readonly TicketRecord[]): string {
	const headerLine = TICKETS_CSV_HEADERS.map(escapeCsvCell).join(',')
	const rows = tickets.map(ticket =>
		[
			ticket.id,
			ticket.requesterName,
			ticket.title,
			ticket.locationZone,
			ticket.groupName,
			ticket.assignedToName,
			ticket.priority,
			ticket.status,
			ticket.isOverdue ? 'Sí' : 'No',
			formatTicketDate(ticket.createdAt),
			formatTicketDate(ticket.dueAt),
			formatTicketDate(ticket.completedAt),
			ticket.description,
			ticket.comments
		]
			.map(escapeCsvCell)
			.join(',')
	)
	return `\uFEFF${[headerLine, ...rows].join('\r\n')}`
}

/**
 * Descarga en el navegador el CSV de los tickets filtrados.
 */
export function downloadTicketsCsv(tickets: readonly TicketRecord[]): void {
	if (tickets.length === 0) return
	const content = buildTicketsCsv(tickets)
	const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
	const url = URL.createObjectURL(blob)
	const stamp = new Date().toISOString().slice(0, 10)
	const link = document.createElement('a')
	link.href = url
	link.setAttribute('download', `tickets-${stamp}.csv`)
	document.body.appendChild(link)
	link.click()
	document.body.removeChild(link)
	URL.revokeObjectURL(url)
}
