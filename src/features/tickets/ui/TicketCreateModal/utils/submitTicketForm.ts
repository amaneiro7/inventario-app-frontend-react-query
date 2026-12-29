import type { TicketPriorityEnum } from '@/entities/ticket/domain/ticket.enums'
import type { TicketTemplateDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type { TicketCreateFormData } from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import type { ModeTicketCreateModal } from '../index'

interface BuildCreateTicketPayloadParams {
	template: TicketTemplateDto
	formData: TicketCreateFormData
	resolvedContactPhone: string
	resolvedLocationId: string
	resolvedDeviceId: string
	mode: ModeTicketCreateModal
	canCreateOnBehalf: boolean
}

/**
 * Construye el payload limpio para crear una solicitud de soporte.
 */
export function buildCreateTicketPayload({
	template,
	formData,
	resolvedContactPhone,
	resolvedLocationId,
	resolvedDeviceId,
	mode,
	canCreateOnBehalf
}: BuildCreateTicketPayloadParams) {
	return {
		templateId: template.id,
		title: formData.title.trim(),
		description: formData.description.trim(),
		contactPhone: resolvedContactPhone.trim() || undefined,
		locationId: resolvedLocationId || undefined,
		locationDetail: formData.locationDetail.trim() || undefined,
		deviceId: resolvedDeviceId || undefined,
		affectedEmployeeId:
			mode === 'console' && canCreateOnBehalf && formData.affectedEmployeeId
				? formData.affectedEmployeeId
				: undefined,
		priority: mode === 'console' ? (formData.priority as TicketPriorityEnum) : undefined,
		customFields:
			template.formSchema && template.formSchema.length > 0
				? formData.customFields
				: undefined
	}
}
