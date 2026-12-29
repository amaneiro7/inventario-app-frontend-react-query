import { useCallback, useReducer } from 'react'
import {
	useKnownErrorsList,
	useManualsList
} from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import type {
	TicketAreaDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	createInitialTemplateFormState,
	ticketTemplateFormReducer,
	type TicketTemplateFormState
} from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'
import { useSaveTicketTemplate } from '@/entities/ticket/infra/useTicketCatalogQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	buildTicketTemplatePayload,
	validateTemplateFormState
} from '../utils/buildTemplatePayload'

export type TemplateScalarField = Exclude<
	keyof TicketTemplateFormState,
	'fields' | 'suggestedManualIds' | 'suggestedKnownErrorIds'
>

interface UseTicketTemplateFormParams {
	template: TicketTemplateDto | null
	defaultCategoryId?: string
	areas: TicketAreaDto[]
	onClose: () => void
}

/**
 * Administra permisos, consultas de sugerencias KB, estado del formulario y guardado de plantillas.
 */
export function useTicketTemplateForm({
	template,
	defaultCategoryId,
	areas,
	onClose
}: UseTicketTemplateFormParams) {
	const { hasPermission } = usePermissionCheck()
	const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
	const canReadUsers = hasPermission(PERMISSIONS.USERS.READ_LIST)
	const canReadManuals = hasPermission(PERMISSIONS.MANUALS.READ_LIST)
	const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ_LIST)

	const { data: manualsData } = useManualsList({ pageSize: 50 }, canReadManuals)
	const { data: knownErrorsData } = useKnownErrorsList({ pageSize: 50 }, canReadKnownErrors)
	const saveMutation = useSaveTicketTemplate()

	const [state, dispatch] = useReducer(ticketTemplateFormReducer, undefined, () =>
		createInitialTemplateFormState(template, defaultCategoryId, areas)
	)

	const setField = useCallback(
		<K extends TemplateScalarField>(field: K, value: TicketTemplateFormState[K]) => {
			dispatch({ type: 'setField', payload: { field, value } })
		},
		[]
	)

	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			dispatch({ type: 'setError', payload: null })

			const validationError = validateTemplateFormState(state)
			if (validationError) {
				dispatch({ type: 'setError', payload: validationError })
				return
			}

			try {
				await saveMutation.mutateAsync({
					id: template?.id,
					payload: buildTicketTemplatePayload(state, template)
				})
				onClose()
			} catch {
				// Notificado por el hook
			}
		},
		[state, template, saveMutation, onClose]
	)

	return {
		state,
		dispatch,
		setField,
		handleSubmit,
		isSaving: saveMutation.isPending,
		canReadUnidades,
		canReadUsers,
		canReadManuals,
		canReadKnownErrors,
		manuals: manualsData?.data ?? [],
		knownErrors: knownErrorsData?.data ?? []
	}
}
