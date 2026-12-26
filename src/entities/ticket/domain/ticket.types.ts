import type {
	TicketActivityTypeEnum,
	TicketApprovalStatusEnum,
	TicketPriorityEnum,
	TicketSlaStatusEnum,
	TicketStatusEnum,
	TicketTypeEnum
} from './ticket.enums'
import type { TicketTemplateDto } from './ticketCatalog.types'

export type TicketListView = 'my' | 'queue' | 'assigned' | 'approvals' | 'all'

export interface TicketQueryParams {
	view?: TicketListView
	status?: TicketStatusEnum | ''
	areaId?: string
	categoryId?: string
	priority?: TicketPriorityEnum | ''
	slaStatus?: TicketSlaStatusEnum | ''
	assignedUnidadId?: string
	assignedToUserId?: string
	search?: string
	page?: number
	pageSize?: number
}

export interface TicketDashboardParams {
	from?: string
	to?: string
	areaId?: string
	assignedUnidadId?: string
}

export interface TicketUserRefDto {
	id: string
	userName: string
	name?: string | null
	lastName?: string | null
	email?: string | null
}

export interface TicketEmployeeRefDto {
	id: string
	userName?: string | null
	name?: string | null
	lastName?: string | null
	email?: string | null
	employeeCode?: string | null
}

export interface TicketUnidadRefDto {
	id: string
	name: string
}

export interface TicketLocationRefDto {
	id: string
	name: string
}

export interface TicketDeviceRefDto {
	id: string
	serial?: string | null
	activo?: string | null
	computerName?: string | null
}

export interface TicketSoftwareRefDto {
	id: string
	name: string
}

export interface TicketKnownErrorRefDto {
	id: string
	code: string
	title: string
}

export interface TicketDto {
	id: string
	code: string
	title: string
	description: string
	type?: TicketTypeEnum
	priority: TicketPriorityEnum
	status: TicketStatusEnum
	slaStatus: TicketSlaStatusEnum
	areaId?: string
	categoryId?: string
	templateId?: string
	requesterUserId?: string
	affectedEmployeeId?: string | null
	assignedUnidadId?: string | null
	assignedToUserId?: string | null
	locationId?: string | null
	locationDetail?: string | null
	contactPhone?: string | null
	deviceId?: string | null
	softwareId?: string | null
	knownErrorId?: string | null
	parentTicketId?: string | null
	customFields?: Record<string, unknown> | null
	resolutionSummary?: string | null
	firstResponseAt?: string | null
	resolvedAt?: string | null
	closedAt?: string | null
	cancelledAt?: string | null
	autoCloseAt?: string | null
	slaResponseDueAt?: string | null
	slaResolutionDueAt?: string | null
	csatRating?: number | null
	csatComment?: string | null
	csatSubmittedAt?: string | null
	csatExpiresAt?: string | null
	version: number
	createdAt: string
	updatedAt: string
	area?: { id: string; name: string; code?: string } | null
	category?: { id: string; name: string } | null
	template?: Partial<TicketTemplateDto> | null
	requester?: TicketUserRefDto | null
	affectedEmployee?: TicketEmployeeRefDto | null
	assignedUnidad?: TicketUnidadRefDto | null
	assignedTo?: TicketUserRefDto | null
	location?: TicketLocationRefDto | null
	device?: TicketDeviceRefDto | null
	software?: TicketSoftwareRefDto | null
	knownError?: TicketKnownErrorRefDto | null
	parentTicket?: { id: string; code: string; title?: string } | null
}

export interface TicketApprovalDto {
	id: string
	ticketId: string
	status: TicketApprovalStatusEnum
	approverUserId?: string | null
	approverUnidadId?: string | null
	decidedByUserId?: string | null
	comment?: string | null
	decidedAt?: string | null
	createdAt: string
	approverUser?: TicketUserRefDto | null
	approverUnidad?: TicketUnidadRefDto | null
	decidedBy?: TicketUserRefDto | null
}

export interface TicketCommentDto {
	id: string
	ticketId: string
	authorUserId?: string | null
	body: string
	isInternal: boolean
	createdAt: string
	updatedAt?: string
	author?: TicketUserRefDto | null
}

export interface TicketAttachmentDto {
	id: string
	ticketId: string
	commentId?: string | null
	fileName: string
	mimeType?: string | null
	sizeBytes?: number | null
	uploadedByUserId?: string | null
	createdAt: string
	uploadedBy?: TicketUserRefDto | null
}

export interface TicketChecklistItemDto {
	id: string
	ticketId: string
	label: string
	isCompleted: boolean
	position?: number
	completedAt?: string | null
	completedByUserId?: string | null
}

export interface TicketActivityDto {
	id: string
	ticketId: string
	activityType: TicketActivityTypeEnum
	actorUserId?: string | null
	description?: string | null
	metadata?: Record<string, unknown> | null
	createdAt: string
	actor?: TicketUserRefDto | null
}

export interface TicketDetailDto extends TicketDto {
	approvals: TicketApprovalDto[]
	comments: TicketCommentDto[]
	attachments: TicketAttachmentDto[]
	checklist: TicketChecklistItemDto[]
	activities: TicketActivityDto[]
}

export interface TicketListInfo {
	total: number
	page: number
	totalPage: number
}

export interface TicketListResponse {
	data: TicketDto[]
	info: TicketListInfo
}

export interface TicketDashboardDto {
	period: {
		from: string | null
		to: string | null
	}
	totals: {
		total: number
		pendingApproval: number
		open: number
		inProgress: number
		waitingUser: number
		resolved: number
		closed: number
		cancelled: number
	}
	sla: {
		onTrack: number
		atRisk: number
		breached: number
		paused: number
		met: number
		complianceRatePercent: number
	}
	csat: {
		responses: number
		averageRating: number | null
		distribution: {
			'1': number
			'2': number
			'3': number
			'4': number
			'5': number
		}
	}
	fcr: {
		resolvedTotal: number
		resolvedByFirstContact: number
		fcrRatePercent: number
	}
	avgResolutionMinutes: number | null
	byStatus: Array<{ status: TicketStatusEnum; count: number }>
	byPriority: Array<{ priority: TicketPriorityEnum; count: number }>
	byArea: Array<{
		areaId: string
		areaName: string
		areaCode: string
		count: number
		breached: number
	}>
	byUnidad: Array<{
		unidadId: string | null
		unidadName: string | null
		openCount: number
		breachedCount: number
	}>
	topTemplates: Array<{
		templateId: string
		templateName: string
		count: number
	}>
}

export interface SlaJobRunResultDto {
	evaluatedSla: number
	transitionedToAtRisk: number
	transitionedToBreached: number
	autoClosed: number
	errors: number | string[]
}

export interface CreateTicketPayload {
	templateId: string
	title: string
	description: string
	affectedEmployeeId?: string | null
	locationId?: string | null
	locationDetail?: string | null
	contactPhone?: string | null
	deviceId?: string | null
	softwareId?: string | null
	knownErrorId?: string | null
	customFields?: Record<string, unknown> | null
	priority?: TicketPriorityEnum
}

export interface VersionedTicketPayload {
	version?: number
}

export interface UpdateTicketPayload extends VersionedTicketPayload {
	title?: string
	description?: string
	priority?: TicketPriorityEnum
	locationId?: string | null
	locationDetail?: string | null
	contactPhone?: string | null
	deviceId?: string | null
	softwareId?: string | null
	knownErrorId?: string | null
	customFields?: Record<string, unknown> | null
}

export interface AssignTicketPayload extends VersionedTicketPayload {
	assignedToUserId: string | null
	assignedUnidadId?: string | null
}

export interface PauseTicketPayload extends VersionedTicketPayload {
	reason?: string
}

export interface RedirectTicketPayload extends VersionedTicketPayload {
	templateId: string
	reason: string
	assignedUnidadId?: string | null
}

export interface CancelAndCloneTicketPayload extends VersionedTicketPayload {
	templateId: string
	reason: string
	title?: string
	description?: string
	locationId?: string | null
}

export interface CancelAndCloneTicketResultDto {
	cancelledTicket: TicketDto
	clonedTicket: TicketDto
}

export interface ResolveTicketPayload extends VersionedTicketPayload {
	resolutionSummary: string
	knownErrorId?: string | null
}

export interface ReopenTicketPayload extends VersionedTicketPayload {
	reason?: string
}

export interface CancelTicketPayload extends VersionedTicketPayload {
	reason: string
}

export interface ApprovalDecisionPayload extends VersionedTicketPayload {
	comment?: string
}

export interface SubmitCsatPayload {
	rating: number
	comment?: string
}

export interface AddTicketCommentPayload {
	body: string
	isInternal?: boolean
}

export interface ToggleTicketChecklistPayload {
	isCompleted: boolean
}

export interface TicketContextDeviceDto {
	id: string
	serial?: string | null
	activo?: string | null
	computerName?: string | null
	brandName?: string | null
	modelName?: string | null
	categoryName?: string | null
	locationId?: string | null
	locationName?: string | null
	employeeId?: string | null
}

export interface TicketContextEmployeeDto {
	id: string
	userName?: string | null
	name?: string | null
	lastName?: string | null
	email?: string | null
	employeeCode?: string | null
	locationId?: string | null
	locationName?: string | null
	phone?: string[] | string | null
	extension?: string[] | string | null
	contactPhone?: string | null
}

export interface TicketContextLocationDto {
	id: string
	name: string
	siteName?: string | null
	cityName?: string | null
	stateName?: string | null
}

export interface TicketMyAssetsContextDto {
	employee: TicketContextEmployeeDto | null
	myDevices: TicketContextDeviceDto[]
	locationDevices: TicketContextDeviceDto[]
}

export interface LookupTicketDevicesParams {
	search?: string
	employeeId?: string
	locationId?: string
}
