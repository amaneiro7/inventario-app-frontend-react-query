import {
	TicketSlaStatusEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import type { TodoDto } from '@/entities/todo/domain/todo.types'

export type NotificationSeverity = 'danger' | 'warning' | 'info'
export type NotificationCategory = 'sla' | 'approval' | 'ticket' | 'todo'

export interface AppNotification {
	id: string
	category: NotificationCategory
	severity: NotificationSeverity
	title: string
	description: string
	to: string
	timestamp?: string | null
}

interface BuildNotificationsInput {
	assignedTickets?: TicketDto[]
	approvalTickets?: TicketDto[]
	todos?: TodoDto[]
	now?: Date
}

const SEVERITY_RANK: Record<NotificationSeverity, number> = {
	danger: 0,
	warning: 1,
	info: 2
}

const INACTIVE_TICKET_STATUSES = new Set<TicketStatusEnum>([
	TicketStatusEnum.CLOSED,
	TicketStatusEnum.CANCELLED,
	TicketStatusEnum.RESOLVED
])

const INACTIVE_TODO_STATUSES = new Set<string>(['completada', 'cancelada', 'eliminada'])
const DUE_SOON_WINDOW_MS = 48 * 60 * 60 * 1000
const MAX_NOTIFICATIONS = 15

function parseTimestamp(value?: string | null): number {
	if (!value) return 0
	const ms = new Date(value).getTime()
	return Number.isNaN(ms) ? 0 : ms
}

/**
 * Construye, deduplica y ordena las alertas in-app del usuario a partir de
 * sus tickets asignados, aprobaciones pendientes y tareas activas.
 */
export function buildNotifications({
	assignedTickets = [],
	approvalTickets = [],
	todos = [],
	now = new Date()
}: BuildNotificationsInput): AppNotification[] {
	const nowMs = now.getTime()
	const byId = new Map<string, AppNotification>()

	const push = (item: AppNotification) => {
		if (!byId.has(item.id)) {
			byId.set(item.id, item)
		}
	}

	for (const ticket of assignedTickets) {
		if (INACTIVE_TICKET_STATUSES.has(ticket.status)) continue

		if (ticket.slaStatus === TicketSlaStatusEnum.BREACHED) {
			push({
				id: `ticket-sla-breached-${ticket.id}`,
				category: 'sla',
				severity: 'danger',
				title: `SLA vencido · ${ticket.code}`,
				description: ticket.title,
				to: `/tickets?ticket=${ticket.id}`,
				timestamp: ticket.updatedAt
			})
		} else if (ticket.slaStatus === TicketSlaStatusEnum.AT_RISK) {
			push({
				id: `ticket-sla-risk-${ticket.id}`,
				category: 'sla',
				severity: 'warning',
				title: `SLA en riesgo · ${ticket.code}`,
				description: ticket.title,
				to: `/tickets?ticket=${ticket.id}`,
				timestamp: ticket.updatedAt
			})
		} else {
			push({
				id: `ticket-assigned-${ticket.id}`,
				category: 'ticket',
				severity: 'info',
				title: `Ticket asignado · ${ticket.code}`,
				description: ticket.title,
				to: `/tickets?ticket=${ticket.id}`,
				timestamp: ticket.updatedAt
			})
		}
	}

	for (const ticket of approvalTickets) {
		if (ticket.status !== TicketStatusEnum.PENDING_APPROVAL) continue
		push({
			id: `ticket-approval-${ticket.id}`,
			category: 'approval',
			severity: 'warning',
			title: `Aprobación pendiente · ${ticket.code}`,
			description: ticket.title,
			to: `/tickets?ticket=${ticket.id}`,
			timestamp: ticket.updatedAt
		})
	}

	for (const todo of todos) {
		if (INACTIVE_TODO_STATUSES.has(todo.status)) continue

		if (todo.dueDate) {
			const dueMs = parseTimestamp(todo.dueDate)
			if (dueMs > 0) {
				if (dueMs < nowMs) {
					push({
						id: `todo-overdue-${todo.id}`,
						category: 'todo',
						severity: 'danger',
						title: 'Tarea vencida',
						description: todo.title,
						to: '/todos',
						timestamp: todo.dueDate
					})
					continue
				}
				if (dueMs - nowMs <= DUE_SOON_WINDOW_MS) {
					push({
						id: `todo-soon-${todo.id}`,
						category: 'todo',
						severity: 'warning',
						title: 'Tarea por vencer',
						description: todo.title,
						to: '/todos',
						timestamp: todo.dueDate
					})
					continue
				}
			}
		}

		if (todo.priority === 'URGENT' || todo.priority === 'HIGH') {
			push({
				id: `todo-priority-${todo.id}`,
				category: 'todo',
				severity: 'info',
				title: 'Tarea prioritaria',
				description: todo.title,
				to: '/todos',
				timestamp: todo.updatedAt ?? todo.createdAt ?? null
			})
		}
	}

	return Array.from(byId.values())
		.sort((a, b) => {
			const rankDiff = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]
			if (rankDiff !== 0) return rankDiff
			return parseTimestamp(b.timestamp) - parseTimestamp(a.timestamp)
		})
		.slice(0, MAX_NOTIFICATIONS)
}
