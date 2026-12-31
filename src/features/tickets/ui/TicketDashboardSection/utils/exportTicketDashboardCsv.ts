import {
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDashboardDto } from '@/entities/ticket/domain/ticket.types'
import { type CsvColumn, downloadRowsAsCsv } from '@/shared/lib/utils/exportToCsv'
import { printTableReport } from '@/shared/lib/utils/printReport'
import { formatResolutionMinutes } from './formatResolutionMinutes'

export interface TicketDashboardCsvRow {
	section: string
	metric: string
	value: string | number
	detail: string
}

export const TICKET_DASHBOARD_CSV_COLUMNS: CsvColumn<TicketDashboardCsvRow>[] = [
	{ header: 'Sección', getValue: row => row.section },
	{ header: 'Indicador', getValue: row => row.metric },
	{ header: 'Valor', getValue: row => row.value },
	{ header: 'Detalle', getValue: row => row.detail }
]

/**
 * Aplana las métricas del dashboard SLA/CSAT/FCR en filas exportables a CSV.
 */
export function buildTicketDashboardCsvRows(data: TicketDashboardDto): TicketDashboardCsvRow[] {
	const rows: TicketDashboardCsvRow[] = [
		{
			section: 'Resumen KPI',
			metric: 'Total Tickets',
			value: data.totals.total,
			detail: `Activos: ${
				data.totals.pendingApproval +
				data.totals.open +
				data.totals.inProgress +
				data.totals.waitingUser
			}`
		},
		{
			section: 'Resumen KPI',
			metric: 'Cumplimiento SLA (%)',
			value: data.sla.complianceRatePercent,
			detail: `Cumplidos: ${data.sla.met} · Riesgo: ${data.sla.atRisk} · Vencidos: ${data.sla.breached}`
		},
		{
			section: 'Resumen KPI',
			metric: 'CSAT Promedio',
			value: data.csat.averageRating !== null ? data.csat.averageRating.toFixed(2) : '—',
			detail: `${data.csat.responses} respuesta(s)`
		},
		{
			section: 'Resumen KPI',
			metric: '1er Contacto FCR (%)',
			value: data.fcr.fcrRatePercent,
			detail: `${data.fcr.resolvedByFirstContact} de ${data.fcr.resolvedTotal}`
		},
		{
			section: 'Resumen KPI',
			metric: 'Resolución Promedio',
			value: formatResolutionMinutes(data.avgResolutionMinutes),
			detail: ''
		}
	]

	for (const item of data.byStatus) {
		rows.push({
			section: 'Por Estado',
			metric: TICKET_STATUS_LABELS[item.status] ?? item.status,
			value: item.count,
			detail: ''
		})
	}

	for (const item of data.byPriority) {
		rows.push({
			section: 'Por Prioridad',
			metric: TICKET_PRIORITY_LABELS[item.priority] ?? item.priority,
			value: item.count,
			detail: ''
		})
	}

	for (const area of data.byArea) {
		rows.push({
			section: 'Por Área',
			metric: `${area.areaName} (${area.areaCode})`,
			value: area.count,
			detail: `Vencidos SLA: ${area.breached}`
		})
	}

	for (const unidad of data.byUnidad) {
		rows.push({
			section: 'Carga por Unidad',
			metric: unidad.unidadName ?? 'Sin asignar',
			value: unidad.openCount,
			detail: `Vencidos SLA: ${unidad.breachedCount}`
		})
	}

	return rows
}

/**
 * Descarga el resumen actual del dashboard SLA/CSAT/FCR como archivo CSV UTF-8 BOM.
 */
export function exportTicketDashboardCsv(data: TicketDashboardDto): void {
	downloadRowsAsCsv({
		rows: buildTicketDashboardCsvRows(data),
		columns: TICKET_DASHBOARD_CSV_COLUMNS,
		filenamePrefix: 'dashboard-sla-tickets'
	})
}

/**
 * Abre una vista imprimible / PDF con el resumen SLA/CSAT/FCR del dashboard.
 */
export function printTicketDashboardReport(data: TicketDashboardDto): void {
	printTableReport({
		title: 'Dashboard SLA, CSAT y FCR — Tickets',
		subtitle: 'Resumen de métricas operativas por período, área y unidad',
		summaryCards: [
			{ label: 'Total Tickets', value: data.totals.total },
			{ label: 'Cumplimiento SLA', value: `${data.sla.complianceRatePercent}%` },
			{
				label: 'CSAT Promedio',
				value: data.csat.averageRating !== null ? data.csat.averageRating.toFixed(2) : '—'
			},
			{ label: '1er Contacto FCR', value: `${data.fcr.fcrRatePercent}%` }
		],
		rows: buildTicketDashboardCsvRows(data),
		columns: TICKET_DASHBOARD_CSV_COLUMNS
	})
}
