import { TicketTitle } from '@/entities/ticket/domain/value-object/TicketTitle'
import { TicketDescription } from '@/entities/ticket/domain/value-object/TicketDescription'
import { validateTicketCustomFields } from '../../TicketDynamicFormFields'
import type { TicketTemplateDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type { TicketCreateFormData } from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'


interface ValidateTicketParams {
	template: TicketTemplateDto
	formData: TicketCreateFormData
	resolvedLocationId: string
	resolvedDeviceId: string
	allAvailableDevicesCount: number
}

export function validateTicketForm({
	template,
	formData,
	resolvedLocationId,
	resolvedDeviceId,
	allAvailableDevicesCount
}: ValidateTicketParams): Record<string, string> {
	const errors: Record<string, string> = {}

	if (!TicketTitle.isValid(formData.title)) {
		errors.title = TicketTitle.invalidMessage(formData.title)
	}
	if (!TicketDescription.isValid(formData.description)) {
		errors.description = TicketDescription.invalidMessage()
	}
	if (template.requiresLocation && !resolvedLocationId) {
		errors.locationId = 'Debes seleccionar una ubicación.'
	}
	if (template.requiresDevice && !resolvedDeviceId) {
		errors.deviceId =
			allAvailableDevicesCount > 0
				? 'Esta plantilla requiere indicar el equipo afectado.'
				: 'Esta plantilla requiere un equipo afectado. Usa el buscador por serial, activo o hostname (mín. 3 caracteres) para localizarlo.'
	}

	return {
		...errors,
		...validateTicketCustomFields(template.formSchema, formData.customFields)
	}
}
