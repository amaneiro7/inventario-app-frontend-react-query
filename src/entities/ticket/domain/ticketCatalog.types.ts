import type {
	TicketApproverStrategyEnum,
	TicketPriorityEnum,
	TicketRoutingModeEnum,
	TicketTypeEnum,
	TicketVisibilityScopeEnum
} from './ticket.enums'

export type TicketFormFieldType =
	| 'text'
	| 'textarea'
	| 'select'
	| 'multiselect'
	| 'number'
	| 'date'
	| 'boolean'
	| 'checkbox'

export type TicketFormFieldOption = { label: string; value: string } | string

export interface TicketFormFieldSchema {
	name: string
	label: string
	type: TicketFormFieldType
	required?: boolean
	placeholder?: string
	helperText?: string
	options?: TicketFormFieldOption[]
	defaultValue?: unknown
	min?: number
	max?: number
}

export interface TicketTemplateDto {
	id: string
	categoryId: string
	areaId?: string
	code?: string
	name: string
	description?: string | null
	ticketType: TicketTypeEnum
	defaultPriority: TicketPriorityEnum
	routingMode: TicketRoutingModeEnum
	fixedUnidadId?: string | null
	visibilityScope: TicketVisibilityScopeEnum
	allowedUnidadIds?: string[] | null
	requiresApproval?: boolean
	approverStrategy?: TicketApproverStrategyEnum | null
	approverUnidadId?: string | null
	approverUserId?: string | null
	allowFirstContactResolution?: boolean
	allowSelfClaim?: boolean
	allowSelfUnitCreation?: boolean
	requiresDevice?: boolean
	requiresLocation?: boolean
	slaResponseMinutes?: number | null
	slaResolutionMinutes?: number | null
	formSchema?: TicketFormFieldSchema[] | null
	defaultChecklist?: string[] | null
	suggestedManualIds?: string[]
	suggestedKnownErrorIds?: string[]
	isActive?: boolean
	sortOrder?: number
	version?: number
	createdAt?: string
	updatedAt?: string
}

export interface TicketCategoryDto {
	id: string
	areaId: string
	code?: string
	name: string
	description?: string | null
	icon?: string | null
	defaultUnidadId?: string | null
	defaultUnidad?: { id: string; name: string } | null
	isActive?: boolean
	sortOrder?: number
	version?: number
	templates?: TicketTemplateDto[]
}

export interface TicketAreaDto {
	id: string
	code: string
	name: string
	description?: string | null
	icon?: string | null
	color?: string | null
	isActive?: boolean
	sortOrder?: number
	version?: number
	categories?: TicketCategoryDto[]
}

export interface TicketRoutingRuleDto {
	id: string
	templateId?: string | null
	areaId?: string | null
	categoryId?: string | null
	administrativeRegionId?: string | null
	regionId?: string | null
	stateId?: string | null
	cityId?: string | null
	locationId?: string | null
	targetUnidadId: string
	priorityOrder?: number
	isActive?: boolean
	version?: number
	area?: { id: string; name: string } | null
	category?: { id: string; name: string } | null
	template?: { id: string; name: string } | null
	targetUnidad?: { id: string; name: string } | null
	region?: { id: string; name: string } | null
	state?: { id: string; name: string } | null
	city?: { id: string; name: string } | null
	location?: { id: string; name: string } | null
}

export interface TicketCatalogPortalResponse {
	areas: TicketAreaDto[]
}

export interface TicketCatalogFullResponse {
	areas: TicketAreaDto[]
	routingRules: TicketRoutingRuleDto[]
}

export interface TicketRoutingPreviewPayload {
	templateId: string
	locationId?: string | null
}

export interface TicketRoutingPreviewResultDto {
	matched: boolean
	routingMode?: TicketRoutingModeEnum
	targetUnidadId: string | null
	targetUnidadName?: string | null
	matchedRuleId?: string | null
	reason?: string | null
}

export interface CreateTicketAreaPayload {
	code: string
	name: string
	description?: string | null
	icon?: string | null
	color?: string | null
	isActive?: boolean
	sortOrder?: number
}

export interface UpdateTicketAreaPayload extends Partial<CreateTicketAreaPayload> {
	version?: number
}

export interface CreateTicketCategoryPayload {
	areaId: string
	code?: string
	name: string
	description?: string | null
	icon?: string | null
	defaultUnidadId?: string | null
	isActive?: boolean
	sortOrder?: number
}

export interface UpdateTicketCategoryPayload extends Partial<CreateTicketCategoryPayload> {
	version?: number
}

export interface CreateTicketTemplatePayload {
	categoryId: string
	code?: string
	name: string
	description?: string | null
	ticketType: TicketTypeEnum
	defaultPriority: TicketPriorityEnum
	routingMode: TicketRoutingModeEnum
	fixedUnidadId?: string | null
	visibilityScope: TicketVisibilityScopeEnum
	allowedUnidadIds?: string[] | null
	requiresApproval?: boolean
	approverStrategy?: TicketApproverStrategyEnum | null
	approverUnidadId?: string | null
	approverUserId?: string | null
	allowFirstContactResolution?: boolean
	allowSelfClaim?: boolean
	allowSelfUnitCreation?: boolean
	requiresDevice?: boolean
	requiresLocation?: boolean
	slaResponseMinutes?: number | null
	slaResolutionMinutes?: number | null
	formSchema?: TicketFormFieldSchema[] | null
	defaultChecklist?: string[] | null
	suggestedManualIds?: string[]
	suggestedKnownErrorIds?: string[]
	isActive?: boolean
	sortOrder?: number
}

export interface UpdateTicketTemplatePayload extends Partial<CreateTicketTemplatePayload> {
	version?: number
}

export interface CreateTicketRoutingRulePayload {
	areaId?: string | null
	categoryId?: string | null
	templateId?: string | null
	administrativeRegionId?: string | null
	regionId?: string | null
	stateId?: string | null
	cityId?: string | null
	locationId?: string | null
	targetUnidadId: string
	priorityOrder?: number
	isActive?: boolean
}

export interface UpdateTicketRoutingRulePayload extends Partial<CreateTicketRoutingRulePayload> {
	version?: number
}
