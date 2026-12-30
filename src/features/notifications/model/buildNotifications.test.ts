import { describe, expect, it } from 'vitest'
import {
	TicketPriorityEnum,
	TicketSlaStatusEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import type { TodoDto } from '@/entities/todo/domain/todo.types'
import { buildNotifications } from './buildNotifications'

const NOW = new Date('2026-12-30T15:00:00.000Z')

function makeTicket(overrides: Partial<TicketDto>): TicketDto {
	return {
		id: 't-1',
		code: 'TK-001',
		title: 'Falla de red',
		description: 'Detalle',
		priority: TicketPriorityEnum.MEDIUM,
		status: TicketStatusEnum.IN_PROGRESS,
		slaStatus: TicketSlaStatusEnum.ON_TRACK,
		version: 1,
		createdAt: '2026-12-30T10:00:00.000Z',
		updatedAt: '2026-12-30T14:00:00.000Z',
		...overrides
	}
}

function makeTodo(overrides: Partial<TodoDto>): TodoDto {
	return {
		id: 'todo-1',
		title: 'Revisar respaldo',
		description: null,
		parentId: null,
		status: 'pendiente',
		visibility: 'asignada',
		priority: 'MEDIUM',
		dueDate: null,
		unidadId: null,
		assignedTo: 'u-1',
		deviceId: null,
		locationId: null,
		employeeId: null,
		version: 1,
		updatedAt: '2026-12-30T12:00:00.000Z',
		...overrides
	}
}

describe('buildNotifications', () => {
	it('prioriza SLA vencido, tareas vencidas, riesgo/aprobaciones y omite cerrados', () => {
		const notifications = buildNotifications({
			now: NOW,
			assignedTickets: [
				makeTicket({ id: 't-closed', code: 'TK-9', status: TicketStatusEnum.CLOSED }),
				makeTicket({
					id: 't-breached',
					code: 'TK-1',
					slaStatus: TicketSlaStatusEnum.BREACHED
				}),
				makeTicket({
					id: 't-risk',
					code: 'TK-2',
					slaStatus: TicketSlaStatusEnum.AT_RISK
				}),
				makeTicket({
					id: 't-normal',
					code: 'TK-3',
					slaStatus: TicketSlaStatusEnum.ON_TRACK
				})
			],
			approvalTickets: [
				makeTicket({
					id: 't-appr',
					code: 'TK-4',
					status: TicketStatusEnum.PENDING_APPROVAL
				})
			],
			todos: [
				makeTodo({
					id: 'td-done',
					status: 'completada',
					dueDate: '2026-12-29T10:00:00.000Z'
				}),
				makeTodo({
					id: 'td-overdue',
					title: 'Tarea atrasada',
					dueDate: '2026-12-29T10:00:00.000Z'
				}),
				makeTodo({
					id: 'td-soon',
					title: 'Tarea próxima',
					dueDate: '2026-12-31T10:00:00.000Z'
				}),
				makeTodo({
					id: 'td-high',
					title: 'Tarea urgente sin fecha',
					priority: 'URGENT',
					dueDate: null
				})
			]
		})

		expect(notifications.map(n => n.id)).toEqual([
			'ticket-sla-breached-t-breached',
			'todo-overdue-td-overdue',
			'todo-soon-td-soon',
			'ticket-sla-risk-t-risk',
			'ticket-approval-t-appr',
			'ticket-assigned-t-normal',
			'todo-priority-td-high'
		])
	})

	it('deduplica por id y limita a un máximo de 15 alertas', () => {
		const duplicate = makeTicket({ id: 'dup-1', code: 'TK-DUP' })
		const manyTickets = Array.from({ length: 20 }, (_, i) =>
			makeTicket({ id: `tk-${i}`, code: `TK-${i}` })
		)

		const result = buildNotifications({
			now: NOW,
			assignedTickets: [duplicate, duplicate, ...manyTickets]
		})

		expect(result).toHaveLength(15)
		expect(result.filter(item => item.id === 'ticket-assigned-dup-1')).toHaveLength(1)
	})
})
