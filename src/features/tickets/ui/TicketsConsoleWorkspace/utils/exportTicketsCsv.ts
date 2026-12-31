import {
	TICKET_PRIORITY_LABELS,
	TICKET_SLA_STATUS_LABELS,
	TICKET_STATUS_LABELS,
	TICKET_TYPE_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { type CsvColumn, downloadRowsAsCsv } from '@/shared/lib/utils/exportToCsv'
import { printTableReport } from '@/shared/lib/utils/printReport'
import { formatDateTime } from '@/shared/lib/utils/formatDate'

export const TICKET_CSV_COLUMNS: CsvColumn<TicketDto>[] = [
	{ header: 'Código', getValue: row => row.code },
	{ header: 'Tipo', getValue: row => (row.type ? (TICKET_TYPE_LABELS[row.type] ?? row.type) : '') },
	{ header: 'Asunto', getValue: row => row.title },
	{ header: 'Estado', getValue: row => TICKET_STATUS_LABELS[row.status] ?? row.status },
	{ header: 'SLA', getValue: row => TICKET_SLA_STATUS_LABELS[row.slaStatus] ?? row.slaStatus },
	{ header: 'Prioridad', getValue: row => TICKET_PRIORITY_LABELS[row.priority] ?? row.priority },
	{ header: 'Área', getValue: row => row.area?.name ?? '' },
	{ header: 'Categoría', getValue: row => row.category?.name ?? '' },
	{ header: 'Solicitante', getValue: row => row.requester?.userName ?? '' },
	{ header: 'Unidad Asignada', getValue: row => row.assignedUnidad?.name ?? '' },
	{ header: 'Agente Asignado', getValue: row => row.assignedTo?.userName ?? '' },
	{ header: 'Actualizado', getValue: row => formatDateTime(row.updatedAt) }
]

/**
 * Descarga las filas visibles de tickets como un archivo CSV UTF-8 BOM.
 */
export function exportTicketsCsv(tickets: readonly TicketDto[]): void {
	downloadRowsAsCsv({
		rows: tickets,
		columns: TICKET_CSV_COLUMNS,
		filenamePrefix: 'tickets'
	})
}

/**
 * Abre una vista imprimible / PDF con los tickets visibles en la consola.
 */
export function printTicketsReport(tickets: readonly TicketDto[]): void {
	printTableReport({
		title: 'Listado de Tickets — Mesa de Ayuda',
		subtitle: 'Registros visibles en la vista actual de consola',
		rows: tickets,
		columns: TICKET_CSV_COLUMNS
	})
}
