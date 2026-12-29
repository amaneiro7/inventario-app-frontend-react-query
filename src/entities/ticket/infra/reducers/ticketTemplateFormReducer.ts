import {
	TicketApproverStrategyEnum,
	TicketPriorityEnum,
	TicketRoutingModeEnum,
	TicketTypeEnum,
	TicketVisibilityScopeEnum
} from '../../domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketFormFieldSchema,
	TicketFormFieldType,
	TicketTemplateDto
} from '../../domain/ticketCatalog.types'

export interface TemplateDraftField {
	id: string
	name: string
	label: string
	type: TicketFormFieldType
	required: boolean
	placeholder: string
	optionsText: string
}

export interface TicketTemplateFormState {
	categoryId: string
	code: string
	name: string
	description: string
	ticketType: TicketTypeEnum
	defaultPriority: TicketPriorityEnum
	routingMode: TicketRoutingModeEnum
	fixedUnidadId: string
	visibilityScope: TicketVisibilityScopeEnum
	requiresApproval: boolean
	approverStrategy: TicketApproverStrategyEnum
	approverUnidadId: string
	approverUserId: string
	allowFcr: boolean
	allowSelfClaim: boolean
	allowSelfUnitCreation: boolean
	requiresDevice: boolean
	requiresLocation: boolean
	slaResponseMinutes: string
	slaResolutionMinutes: string
	checklistText: string
	isActive: boolean
	sortOrder: string
	fields: TemplateDraftField[]
	suggestedManualIds: string[]
	suggestedKnownErrorIds: string[]
	localError: string | null
}

function toDraftFields(schema?: TicketFormFieldSchema[] | null): TemplateDraftField[] {
	if (!Array.isArray(schema)) return []
	return schema.map((f, index) => ({
		id: `f-${index}-${f.name}`,
		name: f.name,
		label: f.label,
		type: f.type,
		required: Boolean(f.required),
		placeholder: f.placeholder ?? '',
		optionsText: (f.options ?? [])
			.map(opt => (typeof opt === 'string' ? opt : opt.label))
			.join(', ')
	}))
}

export function createInitialTemplateFormState(
	template: TicketTemplateDto | null,
	defaultCategoryId: string | undefined,
	areas: TicketAreaDto[]
): TicketTemplateFormState {
	return {
		categoryId:
			template?.categoryId ?? defaultCategoryId ?? areas[0]?.categories?.[0]?.id ?? '',
		code: template?.code ?? '',
		name: template?.name ?? '',
		description: template?.description ?? '',
		ticketType: template?.ticketType ?? TicketTypeEnum.REQUEST,
		defaultPriority: template?.defaultPriority ?? TicketPriorityEnum.MEDIUM,
		routingMode: template?.routingMode ?? TicketRoutingModeEnum.FIXED_UNIT,
		fixedUnidadId: template?.fixedUnidadId ?? '',
		visibilityScope: template?.visibilityScope ?? TicketVisibilityScopeEnum.ALL_USERS,
		requiresApproval: Boolean(template?.requiresApproval),
		approverStrategy:
			template?.approverStrategy ?? TicketApproverStrategyEnum.REQUESTER_MANAGER,
		approverUnidadId: template?.approverUnidadId ?? '',
		approverUserId: template?.approverUserId ?? '',
		allowFcr: template?.allowFirstContactResolution !== false,
		allowSelfClaim: template?.allowSelfClaim !== false,
		allowSelfUnitCreation: Boolean(template?.allowSelfUnitCreation),
		requiresDevice: Boolean(template?.requiresDevice),
		requiresLocation: Boolean(template?.requiresLocation),
		slaResponseMinutes: template?.slaResponseMinutes?.toString() ?? '',
		slaResolutionMinutes: template?.slaResolutionMinutes?.toString() ?? '',
		checklistText: (template?.defaultChecklist ?? []).join('\n'),
		isActive: template?.isActive !== false,
		sortOrder: template?.sortOrder?.toString() ?? '0',
		fields: toDraftFields(template?.formSchema),
		suggestedManualIds: template?.suggestedManualIds ?? [],
		suggestedKnownErrorIds: template?.suggestedKnownErrorIds ?? [],
		localError: null
	}
}

export type TicketTemplateFormAction =
	| {
			type: 'setField'
			payload: {
				field: Exclude<
					keyof TicketTemplateFormState,
					'fields' | 'suggestedManualIds' | 'suggestedKnownErrorIds'
				>
				value: TicketTemplateFormState[keyof TicketTemplateFormState]
			}
	  }
	| { type: 'addDynamicField' }
	| {
			type: 'updateDynamicField'
			payload: { id: string; patch: Partial<TemplateDraftField> }
	  }
	| { type: 'removeDynamicField'; payload: string }
	| { type: 'toggleManual'; payload: string }
	| { type: 'toggleKnownError'; payload: string }
	| { type: 'setError'; payload: string | null }

export function ticketTemplateFormReducer(
	state: TicketTemplateFormState,
	action: TicketTemplateFormAction
): TicketTemplateFormState {
	switch (action.type) {
		case 'setField':
			return {
				...state,
				[action.payload.field]: action.payload.value,
				localError: null
			}

		case 'addDynamicField':
			return {
				...state,
				fields: [
					...state.fields,
					{
						id: `f-${Date.now()}-${state.fields.length}`,
						name: '',
						label: '',
						type: 'text',
						required: false,
						placeholder: '',
						optionsText: ''
					}
				]
			}

		case 'updateDynamicField':
			return {
				...state,
				fields: state.fields.map(item =>
					item.id === action.payload.id ? { ...item, ...action.payload.patch } : item
				)
			}

		case 'removeDynamicField':
			return {
				...state,
				fields: state.fields.filter(item => item.id !== action.payload)
			}

		case 'toggleManual': {
			const id = action.payload
			return {
				...state,
				suggestedManualIds: state.suggestedManualIds.includes(id)
					? state.suggestedManualIds.filter(x => x !== id)
					: [...state.suggestedManualIds, id]
			}
		}

		case 'toggleKnownError': {
			const id = action.payload
			return {
				...state,
				suggestedKnownErrorIds: state.suggestedKnownErrorIds.includes(id)
					? state.suggestedKnownErrorIds.filter(x => x !== id)
					: [...state.suggestedKnownErrorIds, id]
			}
		}

		case 'setError':
			return {
				...state,
				localError: action.payload
			}

		default:
			return state
	}
}
