import { useCallback, useMemo, useState } from 'react'
import type { TicketContextEmployeeDto } from '@/entities/ticket/domain/ticket.types'
import {
	useLookupTicketEmployees,
	useLookupTicketLocations
} from '@/entities/ticket/infra/useTicketQueries'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { formatContextEmployeeLabel } from '../utils/formatContextEmployeeLabel'
import { formatContextLocationLabel } from '../utils/formatContextLocationLabel'

interface UseTicketLocationLookupParams {
	enabled: boolean
	canLookupEmployees: boolean
	canCreateOnBehalf: boolean
	effectiveEmployee: TicketContextEmployeeDto | null
	selectedAffectedEmployee: TicketContextEmployeeDto | null
}

/**
 * Gestiona las búsquedas asíncronas de ubicaciones y empleados afectados.
 */
export function useTicketLocationLookup({
	enabled,
	canLookupEmployees,
	canCreateOnBehalf,
	effectiveEmployee,
	selectedAffectedEmployee
}: UseTicketLocationLookupParams) {
	const [locationSearch, setLocationSearch] = useState('')
	const [debouncedLocationSearch] = useDebounce(locationSearch, 250)
	const [employeeSearch, setEmployeeSearch] = useState('')
	const [debouncedEmployeeSearch] = useDebounce(employeeSearch, 250)

	const {
		data: locationResults = [],
		isLoading: isLocationsLoading,
		isFetching: isLocationsFetching
	} = useLookupTicketLocations(debouncedLocationSearch, enabled)

	const {
		data: employeeResults = [],
		isLoading: isEmployeesLoading,
		isFetching: isEmployeesFetching
	} = useLookupTicketEmployees(
		debouncedEmployeeSearch,
		enabled && canLookupEmployees && canCreateOnBehalf
	)

	const locationOptions = useMemo(() => {
		const map = new Map<string, { id: string; name: string }>()
		const prefilledId = effectiveEmployee?.locationId
		if (prefilledId) {
			map.set(prefilledId, {
				id: prefilledId,
				name: effectiveEmployee?.locationName || 'Ubicación registrada'
			})
		}
		for (const loc of locationResults) {
			map.set(loc.id, {
				id: loc.id,
				name: formatContextLocationLabel(loc)
			})
		}
		return Array.from(map.values())
	}, [effectiveEmployee?.locationId, effectiveEmployee?.locationName, locationResults])

	const employeeOptions = useMemo(() => {
		const map = new Map<string, { id: string; name: string }>()
		if (selectedAffectedEmployee) {
			map.set(selectedAffectedEmployee.id, {
				id: selectedAffectedEmployee.id,
				name: formatContextEmployeeLabel(selectedAffectedEmployee)
			})
		}
		for (const emp of employeeResults) {
			map.set(emp.id, {
				id: emp.id,
				name: formatContextEmployeeLabel(emp)
			})
		}
		return Array.from(map.values())
	}, [selectedAffectedEmployee, employeeResults])

	const resetLookups = useCallback(() => {
		setLocationSearch('')
		setEmployeeSearch('')
	}, [])

	return {
		locationSearch,
		setLocationSearch,
		locationOptions,
		isLocationsLoading,
		isLocationsFetching,
		employeeSearch,
		setEmployeeSearch,
		employeeResults,
		employeeOptions,
		isEmployeesLoading,
		isEmployeesFetching,
		resetLookups
	}
}
