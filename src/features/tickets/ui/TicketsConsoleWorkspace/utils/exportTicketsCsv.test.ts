import { describe, expect, it } from 'vitest'
import {
	TicketPriorityEnum,
	TicketSlaStatusEnum,
	TicketStatusEnum,
	TicketTypeEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { buildCsvFromRows } from '@/shared/lib/utils/exportToCsv'
import { TICKET_CSV_COLUMNS } from './exportTicketsCsv'

describe('exportTicketsCsv', () => {
	it('serializa los campos principales del ticket con encabezados en español', () => {
		const sampleTicket: TicketDto = {
			id: 'tk-1',
			code: 'TK-100',
			title: 'Error en impresora',
			description: 'No imprime',
			type: TicketTypeEnum.INCIDENT,
			priority: TicketPriorityEnum.HIGH,
			status: TicketStatusEnum.OPEN,
			slaStatus: TicketSlaStatusEnum.AT_RISK,
			version: 1,
			area: { id: 'a1', name: 'Soporte' },
			category: { id: 'c1', name: 'Hardware' },
			requester: { id: 'u1', userName: 'jperez' },
			assignedUnidad: { id: 'un1', name: 'Mesa N1' },
			assignedTo: { id: 'u2', userName: 'amaneiro' },
			createdAt: '2026-12-30T10:00:00.000Z',
			updatedAt: '2026-12-30T12:00:00.000Z'
		}

		const csv = buildCsvFromRows([sampleTicket], TICKET_CSV_COLUMNS)
		expect(csv).toContain('Código,Tipo,Asunto,Estado,SLA,Prioridad')
		expect(csv).toContain('TK-100,Incidente,Error en impresora')
		expect(csv).toContain('Soporte,Hardware,jperez,Mesa N1,amaneiro')
	})
})
