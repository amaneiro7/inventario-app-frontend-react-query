import { useCallback, useMemo, useState } from 'react'
import type { TicketContextDeviceDto } from '@/entities/ticket/domain/ticket.types'
import { useLookupTicketDevices } from '@/entities/ticket/infra/useTicketQueries'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'

interface UseTicketDeviceSelectionParams {
	enabled: boolean
	hasThirdPartyEmployee: boolean
	affectedEmployeeId: string
	resolvedLocationId: string
	myDevices: TicketContextDeviceDto[] | undefined
	locationDevices: TicketContextDeviceDto[] | undefined
	dirtyDeviceId: boolean
	formDeviceId: string
	requiresDevice: boolean
}

/**
 * Resuelve los listados de equipos propios, por ubicación y por búsqueda libre.
 */
export function useTicketDeviceSelection({
	enabled,
	hasThirdPartyEmployee,
	affectedEmployeeId,
	resolvedLocationId,
	myDevices,
	locationDevices,
	dirtyDeviceId,
	formDeviceId,
	requiresDevice
}: UseTicketDeviceSelectionParams) {
	const [deviceSearch, setDeviceSearch] = useState('')
	const [debouncedDeviceSearch] = useDebounce(deviceSearch, 250)

	const { data: affectedEmployeeDevices = [], isFetching: isAffectedDevicesFetching } =
		useLookupTicketDevices(
			{ employeeId: affectedEmployeeId },
			enabled && hasThirdPartyEmployee
		)

	const trimmedDeviceSearch = debouncedDeviceSearch.trim()
	const canRunDeviceSearch = enabled && trimmedDeviceSearch.length >= 3

	const { data: searchedDevices = [], isFetching: isDeviceSearchFetching } =
		useLookupTicketDevices(
			{
				search: trimmedDeviceSearch,
				locationId:
					!hasThirdPartyEmployee && resolvedLocationId ? resolvedLocationId : undefined
			},
			canRunDeviceSearch
		)

	const primaryDeviceList = useMemo(
		() => (hasThirdPartyEmployee ? affectedEmployeeDevices : (myDevices ?? [])),
		[hasThirdPartyEmployee, affectedEmployeeDevices, myDevices]
	)

	const locationDeviceList = useMemo(() => {
		if (hasThirdPartyEmployee) return []
		const ownIds = new Set((myDevices ?? []).map(d => d.id))
		return (locationDevices ?? []).filter(d => !ownIds.has(d.id))
	}, [hasThirdPartyEmployee, myDevices, locationDevices])

	const extraSearchedDevices = useMemo(() => {
		if (!canRunDeviceSearch) return []
		const seen = new Set([
			...primaryDeviceList.map(d => d.id),
			...locationDeviceList.map(d => d.id)
		])
		return searchedDevices.filter(d => !seen.has(d.id))
	}, [canRunDeviceSearch, primaryDeviceList, locationDeviceList, searchedDevices])

	const allAvailableDevicesCount =
		primaryDeviceList.length + locationDeviceList.length + extraSearchedDevices.length

	const singleOwnDeviceId = primaryDeviceList.length === 1 ? primaryDeviceList[0].id : ''

	const resolvedDeviceId = dirtyDeviceId
		? formDeviceId
		: formDeviceId || (requiresDevice ? singleOwnDeviceId : '')

	const resetDeviceSearch = useCallback(() => {
		setDeviceSearch('')
	}, [])

	return {
		deviceSearch,
		setDeviceSearch,
		primaryDeviceList,
		locationDeviceList,
		extraSearchedDevices,
		allAvailableDevicesCount,
		singleOwnDeviceId,
		resolvedDeviceId,
		isAffectedDevicesFetching,
		isDeviceSearchFetching,
		resetDeviceSearch
	}
}
