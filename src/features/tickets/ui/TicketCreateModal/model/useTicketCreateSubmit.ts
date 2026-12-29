import { useCallback } from 'react'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import type { TicketTemplateDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type {
	TicketCreateFormAction,
	TicketCreateFormData
} from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { useCreateTicket } from '@/entities/ticket/infra/useTicketQueries'
import type { ModeTicketCreateModal } from '../index'
import { buildCreateTicketPayload } from '../utils/submitTicketForm'
import { validateTicketForm } from '../utils/ticketValidation'

interface UseTicketCreateSubmitParams {
	selectedTemplate: TicketTemplateDto | null
	formData: TicketCreateFormData
	resolvedContactPhone: string
	resolvedLocationId: string
	resolvedDeviceId: string
	allAvailableDevicesCount: number
	mode: ModeTicketCreateModal
	canCreateOnBehalf: boolean
	dispatch: React.Dispatch<TicketCreateFormAction>
	onSuccessClose: () => void
	onCreated?: (ticket: TicketDto) => void
}

/**
 * Valida y envía el formulario de creación de solicitudes.
 */
export function useTicketCreateSubmit({
	selectedTemplate,
	formData,
	resolvedContactPhone,
	resolvedLocationId,
	resolvedDeviceId,
	allAvailableDevicesCount,
	mode,
	canCreateOnBehalf,
	dispatch,
	onSuccessClose,
	onCreated
}: UseTicketCreateSubmitParams) {
	const createMutation = useCreateTicket()

	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			if (!selectedTemplate) return

			const nextErrors = validateTicketForm({
				template: selectedTemplate,
				formData,
				resolvedLocationId,
				resolvedDeviceId,
				allAvailableDevicesCount
			})

			if (Object.keys(nextErrors).length > 0) {
				dispatch({ type: 'setErrors', payload: nextErrors })
				return
			}

			dispatch({ type: 'setSubmitError', payload: null })

			try {
				const payload = buildCreateTicketPayload({
					template: selectedTemplate,
					formData,
					resolvedContactPhone,
					resolvedLocationId,
					resolvedDeviceId,
					mode,
					canCreateOnBehalf
				})
				const res = await createMutation.mutateAsync(payload)
				const created = res.data
				onSuccessClose()
				if (created) {
					onCreated?.(created)
				}
			} catch (error) {
				dispatch({
					type: 'setSubmitError',
					payload:
						error instanceof Error
							? error.message
							: 'No se pudo crear la solicitud. Verifica los datos e intenta nuevamente.'
				})
			}
		},
		[
			selectedTemplate,
			formData,
			resolvedLocationId,
			resolvedDeviceId,
			allAvailableDevicesCount,
			resolvedContactPhone,
			mode,
			canCreateOnBehalf,
			dispatch,
			createMutation,
			onSuccessClose,
			onCreated
		]
	)

	return {
		handleSubmit,
		isSubmitting: createMutation.isPending
	}
}
