import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BarChart3, FolderTree, Inbox } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { type SavedFilterValue } from '@/features/saved-filters/model/savedFiltersStorage'
import {
	TicketPriorityEnum,
	TicketSlaStatusEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketListView } from '@/entities/ticket/domain/ticket.types'
import {
	useTicketFullCatalog,
	useTicketPortalCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { useTicketsList } from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'

export type WorkspaceSection = 'console' | 'dashboard' | 'catalog'

export interface WorkspaceSectionItem {
	key: WorkspaceSection
	label: string
	icon: typeof Inbox
}

export interface ConsoleViewTab {
	key: TicketListView
	label: string
	visible: boolean
}

/**
 * Encapsula permisos, navegación por query params (`tab`, `ticket`), filtros,
 * paginación y consultas de la consola principal de tickets.
 */
export const useTicketsConsoleWorkspace = () => {
	const { hasPermission } = usePermissionCheck()
	const [searchParams, setSearchParams] = useSearchParams()

	const canReadList = hasPermission(PERMISSIONS.TICKETS.READ_LIST)
	const canReadOwn = hasPermission(PERMISSIONS.TICKETS.READ_OWN)
	const canCreate = hasPermission(PERMISSIONS.TICKETS.CREATE)
	const canCreateOnBehalf = hasPermission(PERMISSIONS.TICKETS.CREATE_ON_BEHALF)
	const canRedirect = hasPermission(PERMISSIONS.TICKETS.REDIRECT)
	const canApprove = hasPermission(PERMISSIONS.TICKETS.APPROVE)
	const canManageCrossUnit = hasPermission(PERMISSIONS.TICKETS.MANAGE_CROSS_UNIT)
	const canReadPortalCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)
	const canReadFullCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)
	const canReadDashboard = hasPermission(PERMISSIONS.TICKETS.READ_DASHBOARD)
	const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
	const canReadUsers = hasPermission(PERMISSIONS.USERS.READ_LIST)

	const isPortalOnly =
		!canReadList &&
		!canCreateOnBehalf &&
		!canRedirect &&
		!canReadDashboard &&
		!canReadFullCatalog

	const requestedTab = searchParams.get('tab') as WorkspaceSection | null
	const availableSections: WorkspaceSectionItem[] = [
		...(canReadList || canReadOwn || canCreate
			? [{ key: 'console' as const, label: 'Consola de Tickets', icon: Inbox }]
			: []),
		...(canReadDashboard
			? [{ key: 'dashboard' as const, label: 'Dashboard SLA', icon: BarChart3 }]
			: []),
		...(canReadFullCatalog
			? [{ key: 'catalog' as const, label: 'Catálogo y Enrutamiento', icon: FolderTree }]
			: [])
	]
	const activeSection: WorkspaceSection =
		requestedTab && availableSections.some(s => s.key === requestedTab)
			? requestedTab
			: (availableSections[0]?.key ?? 'console')

	const selectedTicketId = searchParams.get('ticket')
	const shouldOpenCreateModal =
		searchParams.get('action') === 'new' && canCreate && canReadPortalCatalog
	const consumeCreateAction = useCallback(() => {
		setSearchParams(
			prev => {
				const next = new URLSearchParams(prev)
				next.delete('action')
				return next
			},
			{ replace: true }
		)
	}, [setSearchParams])

	const [selectedView, setSelectedView] = useState<TicketListView | null>(
		() => (searchParams.get('view') as TicketListView | null) ?? null
	)
	const view: TicketListView = selectedView ?? (canManageCrossUnit ? 'all' : 'queue')
	const [status, setStatus] = useState<TicketStatusEnum | ''>(
		() => (searchParams.get('status') as TicketStatusEnum | null) ?? ''
	)
	const [priority, setPriority] = useState<TicketPriorityEnum | ''>(
		() => (searchParams.get('priority') as TicketPriorityEnum | null) ?? ''
	)
	const [slaStatus, setSlaStatus] = useState<TicketSlaStatusEnum | ''>(
		() => (searchParams.get('slaStatus') as TicketSlaStatusEnum | null) ?? ''
	)
	const [areaId, setAreaId] = useState(() => searchParams.get('areaId') ?? '')
	const [categoryId, setCategoryId] = useState(() => searchParams.get('categoryId') ?? '')
	const [assignedUnidadId, setAssignedUnidadId] = useState(
		() => searchParams.get('assignedUnidadId') ?? ''
	)
	const [assignedToUserId, setAssignedToUserId] = useState(
		() => searchParams.get('assignedToUserId') ?? ''
	)
	const [searchInput, setSearchInput] = useState(() => searchParams.get('search') ?? '')
	const [debouncedSearch] = useDebounce(searchInput, 250)
	const [page, setPage] = useState(1)

	const { data: fullCatalog } = useTicketFullCatalog(!isPortalOnly && canReadFullCatalog)
	const { data: portalCatalog } = useTicketPortalCatalog(
		!isPortalOnly && !canReadFullCatalog && canReadPortalCatalog
	)

	const areas = useMemo(
		() => (canReadFullCatalog ? fullCatalog?.areas : portalCatalog?.areas) ?? [],
		[canReadFullCatalog, fullCatalog?.areas, portalCatalog?.areas]
	)
	const availableCategories = useMemo(() => {
		if (!areaId) return []
		return areas.find(a => a.id === areaId)?.categories ?? []
	}, [areas, areaId])

	const { data, isLoading, isFetching, isError, error, refetch } = useTicketsList(
		{
			view,
			status,
			priority,
			slaStatus,
			areaId: areaId || undefined,
			categoryId: categoryId || undefined,
			assignedUnidadId: assignedUnidadId || undefined,
			assignedToUserId: assignedToUserId || undefined,
			search: debouncedSearch,
			page,
			pageSize: 20
		},
		!isPortalOnly && activeSection === 'console' && !selectedTicketId
	)

	const setSectionTab = (nextTab: WorkspaceSection) => {
		const next = new URLSearchParams(searchParams)
		next.set('tab', nextTab)
		next.delete('ticket')
		setSearchParams(next)
	}

	const openTicket = (id: string) => {
		const next = new URLSearchParams(searchParams)
		next.set('ticket', id)
		setSearchParams(next)
	}

	const closeTicket = () => {
		const next = new URLSearchParams(searchParams)
		next.delete('ticket')
		setSearchParams(next)
	}

	const viewTabs: ConsoleViewTab[] = [
		{ key: 'queue', label: 'Cola de unidad', visible: true },
		{ key: 'assigned', label: 'Asignados a mí', visible: true },
		{ key: 'approvals', label: 'Aprobaciones', visible: canApprove || canReadList },
		{ key: 'all', label: 'Todos', visible: canManageCrossUnit || canReadList },
		{ key: 'my', label: 'Mis solicitudes', visible: canReadOwn || canCreate }
	]

	const tickets = data?.data ?? []
	const info = data?.info ?? { total: 0, page: 1, totalPage: 1 }

	const hasActiveFilters = Boolean(
		status ||
			priority ||
			slaStatus ||
			areaId ||
			categoryId ||
			assignedUnidadId ||
			assignedToUserId ||
			searchInput
	)

	const clearFilters = () => {
		setStatus('')
		setPriority('')
		setSlaStatus('')
		setAreaId('')
		setCategoryId('')
		setAssignedUnidadId('')
		setAssignedToUserId('')
		setSearchInput('')
		setPage(1)
	}

	const savedFiltersQuery = useMemo(
		() => ({
			view: selectedView ?? '',
			status,
			priority,
			slaStatus,
			areaId,
			categoryId,
			assignedUnidadId,
			assignedToUserId,
			search: searchInput
		}),
		[
			selectedView,
			status,
			priority,
			slaStatus,
			areaId,
			categoryId,
			assignedUnidadId,
			assignedToUserId,
			searchInput
		]
	)

	const applySavedFilters = useCallback((filters: Record<string, SavedFilterValue>) => {
		const read = (key: string) => (filters[key] !== undefined ? String(filters[key]) : '')
		const nextView = read('view') as TicketListView | ''
		setSelectedView(nextView || null)
		setStatus(read('status') as TicketStatusEnum | '')
		setPriority(read('priority') as TicketPriorityEnum | '')
		setSlaStatus(read('slaStatus') as TicketSlaStatusEnum | '')
		setAreaId(read('areaId'))
		setCategoryId(read('categoryId'))
		setAssignedUnidadId(read('assignedUnidadId'))
		setAssignedToUserId(read('assignedToUserId'))
		setSearchInput(read('search'))
		setPage(1)
	}, [])

	return {
		isPortalOnly,
		canCreate,
		canReadPortalCatalog,
		canReadUnidades,
		canReadUsers,
		availableSections,
		activeSection,
		selectedTicketId,
		shouldOpenCreateModal,
		consumeCreateAction,
		view,
		setSelectedView,
		viewTabs,
		status,
		setStatus,
		priority,
		setPriority,
		slaStatus,
		setSlaStatus,
		areaId,
		setAreaId,
		categoryId,
		setCategoryId,
		assignedUnidadId,
		setAssignedUnidadId,
		assignedToUserId,
		setAssignedToUserId,
		searchInput,
		setSearchInput,
		page,
		setPage,
		areas,
		availableCategories,
		tickets,
		info,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
		hasActiveFilters,
		clearFilters,
		savedFiltersQuery,
		applySavedFilters,
		setSectionTab,
		openTicket,
		closeTicket
	}
}
