import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'

export const PORTAL_TICKETS_PAGE_SIZE = 15

export const PORTAL_STATUS_FILTERS: Array<{ value: TicketStatusEnum | ''; label: string }> = [
	{ value: '', label: 'Todos' },
	{ value: TicketStatusEnum.OPEN, label: 'Abiertos' },
	{ value: TicketStatusEnum.IN_PROGRESS, label: 'En progreso' },
	{ value: TicketStatusEnum.WAITING_USER, label: 'Esperando usuario' },
	{ value: TicketStatusEnum.PENDING_APPROVAL, label: 'Pend. aprobación' },
	{ value: TicketStatusEnum.RESOLVED, label: 'Resueltos' },
	{ value: TicketStatusEnum.CLOSED, label: 'Cerrados' }
]
