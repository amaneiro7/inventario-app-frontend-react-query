import {
	TicketApproverStrategyEnum,
	TicketRoutingModeEnum
} from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketFormFieldSchema,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import type { TicketTemplateFormState } from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'

/**
 * Valida los campos obligatorios del estado de plantilla y devuelve el mensaje de error si falla.
 */
export function validateTemplateFormState(state: TicketTemplateFormState): string | null {
	if (!state.categoryId) {
		return 'Debes seleccionar una categoría.'
	}
	if (!state.name.trim()) {
		return 'El nombre de la plantilla es obligatorio.'
	}
	return null
}

/**
 * Construye el payload limpio de creación/actualización de una plantilla de ticket.
 */
export function buildTicketTemplatePayload(
	state: TicketTemplateFormState,
	template: TicketTemplateDto | null
) {
	const formSchema: TicketFormFieldSchema[] = state.fields
		.filter(f => f.name.trim() && f.label.trim())
		.map(f => ({
			name: f.name.trim(),
			label: f.label.trim(),
			type: f.type,
			required: f.required,
			...(f.placeholder.trim() ? { placeholder: f.placeholder.trim() } : {}),
			...(f.type === 'select' || f.type === 'multiselect'
				? {
						options: f.optionsText
							.split(',')
							.map(s => s.trim())
							.filter(Boolean)
					}
				: {})
		}))

	const defaultChecklist = state.checklistText
		.split('\n')
		.map(line => line.trim())
		.filter(Boolean)

	return {
		categoryId: state.categoryId,
		code: state.code.trim() || undefined,
		name: state.name.trim(),
		description: state.description.trim() || null,
		ticketType: state.ticketType,
		defaultPriority: state.defaultPriority,
		routingMode: state.routingMode,
		fixedUnidadId:
			state.routingMode === TicketRoutingModeEnum.FIXED_UNIT
				? state.fixedUnidadId || null
				: null,
		visibilityScope: state.visibilityScope,
		requiresApproval: state.requiresApproval,
		approverStrategy: state.requiresApproval ? state.approverStrategy : null,
		approverUnidadId:
			state.requiresApproval &&
			state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_UNIT
				? state.approverUnidadId || null
				: null,
		approverUserId:
			state.requiresApproval &&
			state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_USER
				? state.approverUserId || null
				: null,
		allowFirstContactResolution: state.allowFcr,
		allowSelfClaim: state.allowSelfClaim,
		allowSelfUnitCreation: state.allowSelfUnitCreation,
		requiresDevice: state.requiresDevice,
		requiresLocation: state.requiresLocation,
		slaResponseMinutes: state.slaResponseMinutes ? Number(state.slaResponseMinutes) : null,
		slaResolutionMinutes: state.slaResolutionMinutes
			? Number(state.slaResolutionMinutes)
			: null,
		formSchema,
		defaultChecklist,
		suggestedManualIds: state.suggestedManualIds,
		suggestedKnownErrorIds: state.suggestedKnownErrorIds,
		isActive: state.isActive,
		sortOrder: state.sortOrder ? Number(state.sortOrder) : 0,
		...(template?.version !== undefined ? { version: template.version } : {})
	}
}
