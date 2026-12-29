import { useCallback, useMemo, useReducer } from 'react'
import type { TicketContextEmployeeDto } from '@/entities/ticket/domain/ticket.types'
import type {
	TicketAreaDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	createInitialTicketFormState,
	extractEmployeeTicketDefaults,
	ticketCreateFormReducer
} from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { filterCatalogAreas } from '../utils/filterCatalogAreas'

/**
 * Gestiona el estado del formulario y catálogo de creación de tickets.
 */
export function useTicketCreateFormState(areas: TicketAreaDto[]) {
	const [state, dispatch] = useReducer(
		ticketCreateFormReducer,
		undefined,
		createInitialTicketFormState
	)

	const activeAreaId = useMemo(
		() =>
			state.selectedAreaId && areas.some(area => area.id === state.selectedAreaId)
				? state.selectedAreaId
				: (areas[0]?.id ?? ''),
		[areas, state.selectedAreaId]
	)

	const filteredAreas = useMemo(
		() => filterCatalogAreas(areas, activeAreaId, state.catalogSearch),
		[areas, activeAreaId, state.catalogSearch]
	)

	const hasThirdPartyEmployee = Boolean(state.formData.affectedEmployeeId)

	const handleSelectTemplate = useCallback(
		(
			areaName: string,
			categoryName: string,
			template: TicketTemplateDto,
			effectiveEmployee: TicketContextEmployeeDto | null,
			singleOwnDeviceId: string
		) => {
			const defaults = extractEmployeeTicketDefaults(effectiveEmployee)
			dispatch({
				type: 'selectTemplate',
				payload: {
					areaName,
					categoryName,
					template,
					defaults: {
						...defaults,
						deviceId: singleOwnDeviceId
					}
				}
			})
		},
		[]
	)

	const handleSelectAffectedEmployee = useCallback(
		(employeeResults: TicketContextEmployeeDto[], nextId: string) => {
			if (!nextId) {
				dispatch({ type: 'clearAffectedEmployee' })
				return
			}
			const found =
				employeeResults.find(emp => emp.id === nextId) ??
				(state.selectedAffectedEmployee?.id === nextId
					? state.selectedAffectedEmployee
					: null)
			dispatch({
				type: 'selectAffectedEmployee',
				payload: found ?? { id: nextId }
			})
		},
		[state.selectedAffectedEmployee]
	)

	const resetFormState = useCallback(() => {
		dispatch({ type: 'reset' })
	}, [])

	return {
		state,
		dispatch,
		activeAreaId,
		filteredAreas,
		hasThirdPartyEmployee,
		handleSelectTemplate,
		handleSelectAffectedEmployee,
		resetFormState
	}
}
