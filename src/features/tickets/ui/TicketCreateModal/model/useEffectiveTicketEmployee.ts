import { useMemo } from 'react'
import { useGetEmployee } from '@/entities/employee/employee/infra/hook/useGetEmployee'
import { mergeEmployeeContext } from '../utils/ticketEmployee'
import { extractEmployeeTicketDefaults } from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import type { TicketContextEmployeeDto } from '@/entities/ticket/domain/ticket.types'
import type { useTicketPermissions } from './useTicketPermissions'

interface UseEffectiveEmployeeParams {
	user: ReturnType<typeof useTicketPermissions>['user']
	myAssetsEmployee: TicketContextEmployeeDto | null | undefined
	selectedAffectedEmployee: TicketContextEmployeeDto | null
	hasThirdPartyEmployee: boolean
	canReadEmployeeDetail: boolean
}

export function useEffectiveTicketEmployee({
	user,
	myAssetsEmployee,
	selectedAffectedEmployee,
	hasThirdPartyEmployee,
	canReadEmployeeDetail
}: UseEffectiveEmployeeParams) {
	const selfBaseEmployee = useMemo(
		() => mergeEmployeeContext(myAssetsEmployee, user?.employee, user?.employeeId ?? ''),
		[myAssetsEmployee, user?.employee, user?.employeeId]
	)

	const baseEmployee = hasThirdPartyEmployee ? selectedAffectedEmployee : selfBaseEmployee
	const baseContactPhone = extractEmployeeTicketDefaults(baseEmployee).contactPhone ?? ''
	const fallbackEmployeeId =
		canReadEmployeeDetail && !baseContactPhone ? (baseEmployee?.id ?? '') : ''

	const { data: fallbackEmployeeDetail } = useGetEmployee({ id: fallbackEmployeeId })

	const effectiveEmployee = useMemo(
		() => mergeEmployeeContext(baseEmployee, fallbackEmployeeDetail),
		[baseEmployee, fallbackEmployeeDetail]
	)

	return { effectiveEmployee }
}