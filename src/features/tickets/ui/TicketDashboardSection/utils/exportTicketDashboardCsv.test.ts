import { describe, expect, it } from 'vitest'
import {
	TicketPriorityEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDashboardDto } from '@/entities/ticket/domain/ticket.types'
import { buildTicketDashboardCsvRows } from './exportTicketDashboardCsv'

describe('exportTicketDashboardCsv', () => {
	it('aplana KPIs y desgloses del dashboard en filas CSV estructuradas', () => {
		const sample: TicketDashboardDto = {
			period: { from: null, to: null },
			totals: {
				total: 10,
				pendingApproval: 1,
				open: 2,
				inProgress: 3,
				waitingUser: 1,
				resolved: 2,
				closed: 1,
				cancelled: 0
			},
			sla: {
				onTrack: 6,
				atRisk: 2,
				breached: 2,
				paused: 0,
				met: 5,
				complianceRatePercent: 80
			},
			csat: {
				responses: 4,
				averageRating: 4.5,
				distribution: { '1': 0, '2': 0, '3': 1, '4': 0, '5': 3 }
			},
			fcr: { resolvedTotal: 4, resolvedByFirstContact: 3, fcrRatePercent: 75 },
			avgResolutionMinutes: 90,
			byStatus: [{ status: TicketStatusEnum.OPEN, count: 2 }],
			byPriority: [{ priority: TicketPriorityEnum.HIGH, count: 3 }],
			byArea: [
				{ areaId: 'a1', areaName: 'Soporte', areaCode: 'SOP', count: 10, breached: 2 }
			],
			byUnidad: [
				{ unidadId: 'u1', unidadName: 'Mesa N1', openCount: 5, breachedCount: 1 }
			],
			topTemplates: []
		}

		const rows = buildTicketDashboardCsvRows(sample)
		expect(rows.find(r => r.metric === 'Total Tickets')?.value).toBe(10)
		expect(rows.find(r => r.metric === 'Cumplimiento SLA (%)')?.value).toBe(80)
		expect(rows.find(r => r.metric === 'CSAT Promedio')?.value).toBe('4.50')
		expect(rows.find(r => r.metric === 'Resolución Promedio')?.value).toBe('1.5 h')
		expect(rows.some(r => r.section === 'Por Área' && r.metric === 'Soporte (SOP)')).toBe(true)
		expect(rows.some(r => r.section === 'Carga por Unidad' && r.metric === 'Mesa N1')).toBe(
			true
		)
	})
})
