export enum TicketTypeEnum {
	INCIDENT = 'INCIDENT',
	REQUEST = 'REQUEST'
}

export enum TicketPriorityEnum {
	LOW = 'LOW',
	MEDIUM = 'MEDIUM',
	HIGH = 'HIGH',
	CRITICAL = 'CRITICAL'
}

export enum TicketStatusEnum {
	PENDING_APPROVAL = 'PENDING_APPROVAL',
	OPEN = 'OPEN',
	IN_PROGRESS = 'IN_PROGRESS',
	WAITING_USER = 'WAITING_USER',
	RESOLVED = 'RESOLVED',
	CLOSED = 'CLOSED',
	CANCELLED = 'CANCELLED'
}

export enum TicketSlaStatusEnum {
	ON_TRACK = 'ON_TRACK',
	AT_RISK = 'AT_RISK',
	BREACHED = 'BREACHED',
	PAUSED = 'PAUSED',
	MET = 'MET'
}

export enum TicketRoutingModeEnum {
	FIXED_UNIT = 'FIXED_UNIT',
	BY_REGION = 'BY_REGION'
}

export enum TicketVisibilityScopeEnum {
	ALL_USERS = 'ALL_USERS',
	INTERNAL_ONLY = 'INTERNAL_ONLY',
	RESTRICTED_UNITS = 'RESTRICTED_UNITS'
}

export enum TicketApproverStrategyEnum {
	REQUESTER_MANAGER = 'REQUESTER_MANAGER',
	SPECIFIC_UNIT = 'SPECIFIC_UNIT',
	SPECIFIC_USER = 'SPECIFIC_USER'
}

export enum TicketApprovalStatusEnum {
	PENDING = 'PENDING',
	APPROVED = 'APPROVED',
	REJECTED = 'REJECTED'
}

export enum TicketActivityTypeEnum {
	CREATED = 'CREATED',
	STATUS_CHANGED = 'STATUS_CHANGED',
	ASSIGNED = 'ASSIGNED',
	CLAIMED = 'CLAIMED',
	REDIRECTED = 'REDIRECTED',
	APPROVED = 'APPROVED',
	REJECTED = 'REJECTED',
	COMMENT_ADDED = 'COMMENT_ADDED',
	ATTACHMENT_ADDED = 'ATTACHMENT_ADDED',
	SLA_PAUSED = 'SLA_PAUSED',
	SLA_RESUMED = 'SLA_RESUMED',
	SLA_BREACHED = 'SLA_BREACHED',
	CSAT_SUBMITTED = 'CSAT_SUBMITTED',
	CANCELLED_AND_CLONED = 'CANCELLED_AND_CLONED'
}

export type TicketBadgeVariant =
	| 'success-soft'
	| 'warning-soft'
	| 'danger-soft'
	| 'info-soft'
	| 'neutral'

export const TICKET_TYPE_LABELS: Record<TicketTypeEnum, string> = {
	[TicketTypeEnum.INCIDENT]: 'Incidente',
	[TicketTypeEnum.REQUEST]: 'Requerimiento'
}

export const TICKET_PRIORITY_LABELS: Record<TicketPriorityEnum, string> = {
	[TicketPriorityEnum.LOW]: 'Baja',
	[TicketPriorityEnum.MEDIUM]: 'Media',
	[TicketPriorityEnum.HIGH]: 'Alta',
	[TicketPriorityEnum.CRITICAL]: 'Crítica'
}

export const TICKET_PRIORITY_BADGE_VARIANT: Record<TicketPriorityEnum, TicketBadgeVariant> = {
	[TicketPriorityEnum.LOW]: 'neutral',
	[TicketPriorityEnum.MEDIUM]: 'info-soft',
	[TicketPriorityEnum.HIGH]: 'warning-soft',
	[TicketPriorityEnum.CRITICAL]: 'danger-soft'
}

export const TICKET_STATUS_LABELS: Record<TicketStatusEnum, string> = {
	[TicketStatusEnum.PENDING_APPROVAL]: 'Pendiente de aprobación',
	[TicketStatusEnum.OPEN]: 'Abierto',
	[TicketStatusEnum.IN_PROGRESS]: 'En progreso',
	[TicketStatusEnum.WAITING_USER]: 'Esperando usuario',
	[TicketStatusEnum.RESOLVED]: 'Resuelto',
	[TicketStatusEnum.CLOSED]: 'Cerrado',
	[TicketStatusEnum.CANCELLED]: 'Cancelado'
}

export const TICKET_STATUS_BADGE_VARIANT: Record<TicketStatusEnum, TicketBadgeVariant> = {
	[TicketStatusEnum.PENDING_APPROVAL]: 'warning-soft',
	[TicketStatusEnum.OPEN]: 'info-soft',
	[TicketStatusEnum.IN_PROGRESS]: 'info-soft',
	[TicketStatusEnum.WAITING_USER]: 'warning-soft',
	[TicketStatusEnum.RESOLVED]: 'success-soft',
	[TicketStatusEnum.CLOSED]: 'neutral',
	[TicketStatusEnum.CANCELLED]: 'danger-soft'
}

export const TICKET_SLA_STATUS_LABELS: Record<TicketSlaStatusEnum, string> = {
	[TicketSlaStatusEnum.ON_TRACK]: 'En tiempo',
	[TicketSlaStatusEnum.AT_RISK]: 'En riesgo',
	[TicketSlaStatusEnum.BREACHED]: 'Vencido',
	[TicketSlaStatusEnum.PAUSED]: 'Pausado',
	[TicketSlaStatusEnum.MET]: 'Cumplido'
}

export const TICKET_SLA_STATUS_BADGE_VARIANT: Record<TicketSlaStatusEnum, TicketBadgeVariant> = {
	[TicketSlaStatusEnum.ON_TRACK]: 'success-soft',
	[TicketSlaStatusEnum.AT_RISK]: 'warning-soft',
	[TicketSlaStatusEnum.BREACHED]: 'danger-soft',
	[TicketSlaStatusEnum.PAUSED]: 'neutral',
	[TicketSlaStatusEnum.MET]: 'success-soft'
}

export const TICKET_ROUTING_MODE_LABELS: Record<TicketRoutingModeEnum, string> = {
	[TicketRoutingModeEnum.FIXED_UNIT]: 'Unidad fija',
	[TicketRoutingModeEnum.BY_REGION]: 'Por región / ubicación'
}

export const TICKET_VISIBILITY_SCOPE_LABELS: Record<TicketVisibilityScopeEnum, string> = {
	[TicketVisibilityScopeEnum.ALL_USERS]: 'Todos los usuarios',
	[TicketVisibilityScopeEnum.INTERNAL_ONLY]: 'Solo uso interno',
	[TicketVisibilityScopeEnum.RESTRICTED_UNITS]: 'Unidades restringidas'
}

export const TICKET_APPROVER_STRATEGY_LABELS: Record<TicketApproverStrategyEnum, string> = {
	[TicketApproverStrategyEnum.REQUESTER_MANAGER]: 'Jefe del solicitante',
	[TicketApproverStrategyEnum.SPECIFIC_UNIT]: 'Unidad específica',
	[TicketApproverStrategyEnum.SPECIFIC_USER]: 'Usuario específico'
}

export const TICKET_APPROVAL_STATUS_LABELS: Record<TicketApprovalStatusEnum, string> = {
	[TicketApprovalStatusEnum.PENDING]: 'Pendiente',
	[TicketApprovalStatusEnum.APPROVED]: 'Aprobada',
	[TicketApprovalStatusEnum.REJECTED]: 'Rechazada'
}

export const TICKET_ACTIVITY_TYPE_LABELS: Record<TicketActivityTypeEnum, string> = {
	[TicketActivityTypeEnum.CREATED]: 'Ticket creado',
	[TicketActivityTypeEnum.STATUS_CHANGED]: 'Estado actualizado',
	[TicketActivityTypeEnum.ASSIGNED]: 'Ticket asignado',
	[TicketActivityTypeEnum.CLAIMED]: 'Ticket tomado',
	[TicketActivityTypeEnum.REDIRECTED]: 'Ticket redirigido',
	[TicketActivityTypeEnum.APPROVED]: 'Solicitud aprobada',
	[TicketActivityTypeEnum.REJECTED]: 'Solicitud rechazada',
	[TicketActivityTypeEnum.COMMENT_ADDED]: 'Comentario agregado',
	[TicketActivityTypeEnum.ATTACHMENT_ADDED]: 'Adjunto agregado',
	[TicketActivityTypeEnum.SLA_PAUSED]: 'SLA pausado',
	[TicketActivityTypeEnum.SLA_RESUMED]: 'SLA reanudado',
	[TicketActivityTypeEnum.SLA_BREACHED]: 'SLA vencido',
	[TicketActivityTypeEnum.CSAT_SUBMITTED]: 'Encuesta CSAT enviada',
	[TicketActivityTypeEnum.CANCELLED_AND_CLONED]: 'Anulado y clonado'
}
