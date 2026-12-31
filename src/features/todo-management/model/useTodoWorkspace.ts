import { useCallback, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import type { TodoDto } from '@/entities/todo/domain/todo.types'
import {
	useClaimTodoMutation,
	useDeleteTodoMutation,
	useTodoBatchesList,
	useTodosList
} from '@/entities/todo/infra/useTodoQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import type { SavedFilterValue } from '@/features/saved-filters/model/savedFiltersStorage'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import type { PreselectedBulkDevice } from '../ui/TodoBulkModal'
import type { TodoTabId } from '../ui/TodoWorkspace'

interface TodoRouteLocationState {
	preselectedDevices?: PreselectedBulkDevice[]
	openBulkModal?: boolean
}

export function useTodoWorkspace() {
	const [searchParams, setSearchParams] = useSearchParams()
	const location = useLocation()
	const routeState = (location.state ?? null) as TodoRouteLocationState | null
	const { hasPermission, isLoadingPermissions } = usePermissionCheck()

	const canReadList = hasPermission(PERMISSIONS.TODOS.READ_LIST)
	const canReadDetail = hasPermission(PERMISSIONS.TODOS.READ)
	const canCreate = hasPermission(PERMISSIONS.TODOS.CREATE)
	const canCreateTeam = hasPermission(PERMISSIONS.TODOS.CREATE_TEAM)
	const canCreateBulk = hasPermission(PERMISSIONS.TODOS.CREATE_BULK)
	const canAssign = hasPermission(PERMISSIONS.TODOS.ASSIGN)
	const canClaim = hasPermission(PERMISSIONS.TODOS.CLAIM)
	const canUpdate = hasPermission(PERMISSIONS.TODOS.UPDATE)
	const canDelete = hasPermission(PERMISSIONS.TODOS.DELETE)

	const activeTab: TodoTabId =
		searchParams.get('tab') === 'batches' && (canCreateBulk || canReadList)
			? 'batches'
			: 'tasks'

	const [search, setSearch] = useState(() => searchParams.get('search') ?? '')
	const [debouncedSearch] = useDebounce(search, 300)
	const [statusFilter, setStatusFilter] = useState(() => searchParams.get('status') ?? '')
	const [visibilityFilter, setVisibilityFilter] = useState(
		() => searchParams.get('visibility') ?? ''
	)
	const [priorityFilter, setPriorityFilter] = useState(() => searchParams.get('priority') ?? '')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(25)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingTodo, setEditingTodo] = useState<TodoDto | null>(null)
	const [subtaskParentId, setSubtaskParentId] = useState('')
	const [detailTodoId, setDetailTodoId] = useState<string | null>(null)
	const [isBulkOpen, setIsBulkOpen] = useState(() =>
		Boolean(routeState?.openBulkModal && canCreateBulk)
	)
	const [pendingDelete, setPendingDelete] = useState<TodoDto | null>(null)
	const deleteDialogRef = useRef<ModalRef>(null)

	const shouldOpenCreateAction = searchParams.get('action') === 'new' && canCreate
	const effectiveIsFormOpen = isFormOpen || shouldOpenCreateAction
	const effectiveEditingTodo = shouldOpenCreateAction && !isFormOpen ? null : editingTodo
	const effectiveParentId = shouldOpenCreateAction && !isFormOpen ? '' : subtaskParentId

	const closeFormModal = useCallback(() => {
		setIsFormOpen(false)
		if (searchParams.get('action') === 'new') {
			setSearchParams(
				prev => {
					const next = new URLSearchParams(prev)
					next.delete('action')
					return next
				},
				{ replace: true }
			)
		}
	}, [searchParams, setSearchParams])

	const savedFiltersQuery = useMemo(
		() => ({
			search,
			status: statusFilter,
			visibility: visibilityFilter,
			priority: priorityFilter
		}),
		[search, statusFilter, visibilityFilter, priorityFilter]
	)

	const handleApplySavedFilters = useCallback((filters: Record<string, SavedFilterValue>) => {
		const read = (key: string) => (filters[key] !== undefined ? String(filters[key]) : '')
		setSearch(read('search'))
		setStatusFilter(read('status'))
		setVisibilityFilter(read('visibility'))
		setPriorityFilter(read('priority'))
		setPageNumber(1)
	}, [])

	const queryParams = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			status: statusFilter || undefined,
			visibility: visibilityFilter || undefined,
			priority: priorityFilter || undefined
		}),
		[pageNumber, pageSize, debouncedSearch, statusFilter, visibilityFilter, priorityFilter]
	)

	const todosQuery = useTodosList(queryParams, canReadList)
	const isTodosRefreshing = Boolean(todosQuery.isFetching && !todosQuery.isLoading)
	const isTodosStaleData = Boolean(isTodosRefreshing && todosQuery.isPlaceholderData)
	const pendingSummary = useTodosList({ pageSize: 1, status: 'pendiente' }, canReadList)
	const teamQueueSummary = useTodosList({ pageSize: 1, visibility: 'equipo' }, canReadList)
	const batchesSummary = useTodoBatchesList({ pageSize: 1 }, canReadList || canCreateBulk)

	const claimMutation = useClaimTodoMutation()
	const deleteMutation = useDeleteTodoMutation()

	const openCreateForm = useCallback((parentId = '') => {
		setEditingTodo(null)
		setSubtaskParentId(parentId)
		setIsFormOpen(true)
	}, [])

	const openEditForm = useCallback((todo: TodoDto) => {
		setEditingTodo(todo)
		setSubtaskParentId('')
		setIsFormOpen(true)
	}, [])

	const handleConfirmDelete = useCallback(async () => {
		if (!pendingDelete) return
		try {
			await deleteMutation.mutateAsync(pendingDelete.id)
			setPendingDelete(null)
		} catch {
			// Notificado por la mutación
		}
	}, [pendingDelete, deleteMutation])

	return {
		isLoadingPermissions,
		canReadList,
		canReadDetail,
		canCreate,
		canCreateTeam,
		canCreateBulk,
		canAssign,
		canClaim,
		canUpdate,
		canDelete,
		activeTab,
		setTab: (next: string) => setSearchParams({ tab: next }),
		search,
		setSearch: (value: string) => {
			setSearch(value)
			setPageNumber(1)
		},
		statusFilter,
		setStatusFilter: (value: string) => {
			setStatusFilter(value)
			setPageNumber(1)
		},
		visibilityFilter,
		setVisibilityFilter: (value: string) => {
			setVisibilityFilter(value)
			setPageNumber(1)
		},
		priorityFilter,
		setPriorityFilter: (value: string) => {
			setPriorityFilter(value)
			setPageNumber(1)
		},
		pageNumber,
		setPageNumber,
		pageSize,
		setPageSize: (nextSize: number) => {
			setPageSize(nextSize)
			setPageNumber(1)
		},
		savedFiltersQuery,
		handleApplySavedFilters,
		todosQuery,
		isTodosRefreshing,
		isTodosStaleData,
		pendingSummary,
		teamQueueSummary,
		batchesSummary,
		claimTodo: (id: string) => {
			void claimMutation.mutateAsync({ id, startImmediately: true })
		},
		isClaimPending: claimMutation.isPending,
		effectiveIsFormOpen,
		effectiveEditingTodo,
		effectiveParentId,
		openCreateForm,
		openEditForm,
		closeFormModal,
		detailTodoId,
		setDetailTodoId,
		isBulkOpen,
		setIsBulkOpen,
		preselectedDevices: routeState?.preselectedDevices,
		pendingDelete,
		setPendingDelete,
		deleteDialogRef,
		isDeleting: deleteMutation.isPending,
		handleConfirmDelete
	}
}
