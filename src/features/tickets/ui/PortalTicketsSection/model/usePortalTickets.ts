import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import { useTicketsList } from '@/entities/ticket/infra/useTicketQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { PORTAL_TICKETS_PAGE_SIZE } from '../constants/portalTicketFilters'

/**
 * Gestiona permisos, filtros, paginación y selección por URL de las solicitudes del portal.
 */
export function usePortalTickets() {
	const [searchParams, setSearchParams] = useSearchParams()
	const { hasPermission } = usePermissionCheck()

	const canCreate =
		hasPermission(PERMISSIONS.TICKETS.CREATE) &&
		hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)

	const selectedTicketId = searchParams.get('ticket')
	const [statusFilter, setStatusFilter] = useState<TicketStatusEnum | ''>('')
	const [searchInput, setSearchInput] = useState('')
	const [debouncedSearch] = useDebounce(searchInput, 250)
	const [page, setPage] = useState(1)

	const { data, isLoading, isFetching } = useTicketsList(
		{
			view: 'my',
			status: statusFilter,
			search: debouncedSearch,
			page,
			pageSize: PORTAL_TICKETS_PAGE_SIZE
		},
		!selectedTicketId
	)

	const handleStatusChange = useCallback((nextStatus: TicketStatusEnum | '') => {
		setStatusFilter(nextStatus)
		setPage(1)
	}, [])

	const handleSearchChange = useCallback((nextSearch: string) => {
		setSearchInput(nextSearch)
		setPage(1)
	}, [])

	const openTicket = useCallback(
		(id: string) => {
			const next = new URLSearchParams(searchParams)
			next.set('ticket', id)
			setSearchParams(next)
		},
		[searchParams, setSearchParams]
	)

	const closeTicket = useCallback(() => {
		const next = new URLSearchParams(searchParams)
		next.delete('ticket')
		setSearchParams(next)
	}, [searchParams, setSearchParams])

	const tickets = data?.data ?? []
	const info = data?.info ?? { total: 0, page: 1, totalPage: 1 }

	return {
		canCreate,
		selectedTicketId,
		statusFilter,
		searchInput,
		page,
		setPage,
		tickets,
		info,
		isLoading,
		isFetching,
		handleStatusChange,
		handleSearchChange,
		openTicket,
		closeTicket
	}
}
