import type {
	AddTicketCommentPayload,
	ApprovalDecisionPayload,
	AssignTicketPayload,
	CancelAndCloneTicketPayload,
	CancelAndCloneTicketResultDto,
	CancelTicketPayload,
	CreateTicketPayload,
	LookupTicketDevicesParams,
	PauseTicketPayload,
	RedirectTicketPayload,
	ReopenTicketPayload,
	ResolveTicketPayload,
	SlaJobRunResultDto,
	SubmitCsatPayload,
	TicketAttachmentDto,
	TicketChecklistItemDto,
	TicketCommentDto,
	TicketContextDeviceDto,
	TicketContextEmployeeDto,
	TicketContextLocationDto,
	TicketDashboardDto,
	TicketDashboardParams,
	TicketDetailDto,
	TicketDto,
	TicketListResponse,
	TicketMyAssetsContextDto,
	TicketQueryParams,
	ToggleTicketChecklistPayload,
	UpdateTicketPayload,
	VersionedTicketPayload
} from '../ticket.types'

export abstract class TicketRepository {
	abstract list(params?: TicketQueryParams): Promise<TicketListResponse>
	abstract getById(id: string): Promise<TicketDetailDto>
	abstract create(payload: CreateTicketPayload): Promise<{ message: string; data: TicketDto }>
	abstract update(
		id: string,
		payload: UpdateTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract getDashboard(params?: TicketDashboardParams): Promise<TicketDashboardDto>
	abstract runSlaCheck(): Promise<{ message: string; data: SlaJobRunResultDto }>

	abstract claim(
		id: string,
		payload?: VersionedTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract assign(
		id: string,
		payload: AssignTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract pause(
		id: string,
		payload?: PauseTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract resume(
		id: string,
		payload?: VersionedTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract redirect(
		id: string,
		payload: RedirectTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract cancelAndClone(
		id: string,
		payload: CancelAndCloneTicketPayload
	): Promise<{ message: string; data: CancelAndCloneTicketResultDto }>
	abstract resolve(
		id: string,
		payload: ResolveTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract reopen(
		id: string,
		payload?: ReopenTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract close(
		id: string,
		payload?: VersionedTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract cancel(
		id: string,
		payload: CancelTicketPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract approve(
		id: string,
		payload?: ApprovalDecisionPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract reject(
		id: string,
		payload?: ApprovalDecisionPayload
	): Promise<{ message: string; data: TicketDto }>
	abstract submitCsat(
		id: string,
		payload: SubmitCsatPayload
	): Promise<{ message: string; data: TicketDto }>

	abstract addComment(
		ticketId: string,
		payload: AddTicketCommentPayload
	): Promise<{ message: string; data: TicketCommentDto }>
	abstract uploadAttachment(
		ticketId: string,
		file: File,
		commentId?: string
	): Promise<{ message: string; data: TicketAttachmentDto }>
	abstract downloadAttachment(
		ticketId: string,
		attachmentId: string,
		fallbackName?: string
	): Promise<void>
	abstract toggleChecklistItem(
		ticketId: string,
		itemId: string,
		payload: ToggleTicketChecklistPayload
	): Promise<{ message: string; data: TicketChecklistItemDto }>

	abstract getMyAssetsContext(): Promise<TicketMyAssetsContextDto>
	abstract lookupDevices(params?: LookupTicketDevicesParams): Promise<TicketContextDeviceDto[]>
	abstract lookupEmployees(search?: string): Promise<TicketContextEmployeeDto[]>
	abstract lookupLocations(search?: string): Promise<TicketContextLocationDto[]>
}
