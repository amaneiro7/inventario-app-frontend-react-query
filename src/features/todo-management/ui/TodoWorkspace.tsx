import { useCallback, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { type TodoDto } from '@/entities/todo/domain/todo.types'
import {
	useClaimTodoMutation,
	useDeleteTodoMutation,
	useTodoBatchesList,
	useTodosList
} from '@/entities/todo/infra/useTodoQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { type SavedFilterValue } from '@/features/saved-filters/model/savedFiltersStorage'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { exportTodosCsv } from '../model/exportTodosCsv'
import { TodoBatchesPanel } from './TodoBatchesPanel'
import { type PreselectedBulkDevice, TodoBulkModal } from './TodoBulkModal'
import { TodoDetailModal } from './TodoDetailModal'
import { TodoFiltersBar } from './TodoFiltersBar'
import { TodoFormModal } from './TodoFormModal'
import { TodoKpiGrid } from './TodoKpiGrid'
import { TodoTasksTable } from './TodoTasksTable'

export type TodoTabId = 'tasks' | 'batches'

interface TodoRouteLocationState {
	preselectedDevices?: PreselectedBulkDevice[]
	openBulkModal?: boolean
}

export function TodoWorkspace() {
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

	if (isLoadingPermissions) {
		return (
			<div
				className="bg-card border-border/70 h-64 w-full animate-pulse rounded-2xl border p-6"
				aria-label="Cargando módulo de tareas"
			/>
		)
	}

	if (!canReadList) {
		return (
			<Alert variant="warning">
				<Icon name="shieldCheck" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h2">Sin permisos para el módulo To-Do</AlertTitle>
				<AlertDescription>
					No tienes permisos habilitados para consultar la bandeja de tareas.
				</AlertDescription>
			</Alert>
		)
	}

	const rows = todosQuery.data?.data ?? []
	const total = todosQuery.data?.info?.total ?? 0
	const totalPages = todosQuery.data?.info?.totalPage ?? 1

	const openCreateForm = (parentId = '') => {
		setEditingTodo(null)
		setSubtaskParentId(parentId)
		setIsFormOpen(true)
	}

	const openEditForm = (todo: TodoDto) => {
		setEditingTodo(todo)
		setSubtaskParentId('')
		setIsFormOpen(true)
	}

	const handleConfirmDelete = async () => {
		if (!pendingDelete) return
		try {
			await deleteMutation.mutateAsync(pendingDelete.id)
			setPendingDelete(null)
		} catch {
			// Notificado por la mutación
		}
	}

	return (
		<div className="space-y-4">
			<TodoKpiGrid
				totalAccessible={total}
				isLoadingAccessible={todosQuery.isLoading}
				totalPending={pendingSummary.data?.info?.total ?? 0}
				isLoadingPending={pendingSummary.isLoading}
				totalTeamQueue={teamQueueSummary.data?.info?.total ?? 0}
				isLoadingTeamQueue={teamQueueSummary.isLoading}
				totalBatches={batchesSummary.data?.info?.total ?? 0}
				isLoadingBatches={batchesSummary.isLoading}
			/>

			<Tabs
				value={activeTab}
				onValueChange={next => setSearchParams({ tab: next })}
				className="w-full space-y-4"
			>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<TabsList
						data-tour="todo-tabs"
						aria-label="Vistas del módulo To-Do"
						className="w-fit max-w-full"
					>
						<TabsTrigger value="tasks" className="gap-1.5">
							<Icon name="list" aria-hidden="true" className="h-3.5 w-3.5" />
							<span>Tareas</span>
						</TabsTrigger>
						<TabsTrigger value="batches" className="gap-1.5">
							<Icon name="package" aria-hidden="true" className="h-3.5 w-3.5" />
							<span>Lotes Masivos</span>
						</TabsTrigger>
					</TabsList>

					<div data-tour="todo-actions" className="flex flex-wrap items-center gap-2">
						<TableExportCsvButton
							disabled={rows.length === 0 || todosQuery.isLoading}
							onClick={() => exportTodosCsv(rows)}
							title="Exportar tareas visibles a CSV"
						/>
						{canCreateBulk && (
							<Button
								type="button"
								color="blanco"
								size="content"
								buttonSize="medium"
								text="Lote masivo"
								icon={<Icon name="package" aria-hidden="true" className="h-4 w-4" />}
								onClick={() => setIsBulkOpen(true)}
							/>
						)}
						{canCreate && (
							<Button
								type="button"
								color="primary"
								size="content"
								buttonSize="medium"
								text="Nueva tarea"
								icon={
									<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />
								}
								onClick={() => openCreateForm('')}
							/>
						)}
					</div>
				</div>

				<TabsContent value="tasks" className="mt-0 space-y-4">
					<TodoFiltersBar
						search={search}
						statusFilter={statusFilter}
						visibilityFilter={visibilityFilter}
						priorityFilter={priorityFilter}
						onSearchChange={value => {
							setSearch(value)
							setPageNumber(1)
						}}
						onStatusChange={value => {
							setStatusFilter(value)
							setPageNumber(1)
						}}
						onVisibilityChange={value => {
							setVisibilityFilter(value)
							setPageNumber(1)
						}}
						onPriorityChange={value => {
							setPriorityFilter(value)
							setPageNumber(1)
						}}
						savedFiltersQuery={savedFiltersQuery}
						onApplySavedFilters={handleApplySavedFilters}
					/>

					{todosQuery.isError && (
						<Alert variant="destructive">
							<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
							<AlertTitle as="h3">No se pudieron cargar las tareas</AlertTitle>
							<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
								<span>Ocurrió un error al consultar la lista de pendientes.</span>
								<Button
									type="button"
									color="blancoRed"
									size="content"
									buttonSize="small"
									text="Reintentar"
									onClick={() => {
										void todosQuery.refetch()
									}}
								/>
							</AlertDescription>
						</Alert>
					)}

					<TodoTasksTable
						rows={rows}
						total={total}
						totalPages={totalPages}
						pageNumber={pageNumber}
						pageSize={pageSize}
						isLoading={todosQuery.isLoading}
						isError={todosQuery.isError}
						isFetching={isTodosRefreshing}
						isStaleData={isTodosStaleData}
						isClaimPending={claimMutation.isPending}
						canClaim={canClaim}
						canReadDetail={canReadDetail}
						canUpdate={canUpdate}
						canDelete={canDelete}
						onClaim={id => {
							void claimMutation.mutateAsync({ id, startImmediately: true })
						}}
						onViewDetail={setDetailTodoId}
						onEdit={openEditForm}
						onDelete={setPendingDelete}
						onPageChange={setPageNumber}
						onPageSizeChange={nextSize => {
							setPageSize(nextSize)
							setPageNumber(1)
						}}
					/>
				</TabsContent>

				<TabsContent value="batches" className="mt-0">
					<TodoBatchesPanel
						canCreateBulk={canCreateBulk}
						onOpenBulkModal={() => setIsBulkOpen(true)}
					/>
				</TabsContent>
			</Tabs>

			{effectiveIsFormOpen && (
				<TodoFormModal
					key={`form-${effectiveEditingTodo?.id ?? (effectiveParentId || 'new')}`}
					open={effectiveIsFormOpen}
					editingTodo={effectiveEditingTodo}
					defaultParentId={effectiveParentId}
					canCreateTeam={canCreateTeam}
					canAssign={canAssign}
					onClose={closeFormModal}
				/>
			)}

			{Boolean(detailTodoId) && (
				<TodoDetailModal
					todoId={detailTodoId}
					open={Boolean(detailTodoId)}
					canUpdate={canUpdate}
					canClaim={canClaim}
					canCreateSubtask={canCreate}
					onClose={() => setDetailTodoId(null)}
					onEdit={openEditForm}
					onCreateSubtask={parent => openCreateForm(parent.id)}
				/>
			)}

			{isBulkOpen && (
				<TodoBulkModal
					key="bulk-open"
					open={isBulkOpen}
					canCreateTeam={canCreateTeam}
					canAssign={canAssign}
					preselectedDevices={routeState?.preselectedDevices}
					onClose={() => setIsBulkOpen(false)}
				/>
			)}

			<Dialog
				ref={deleteDialogRef}
				open={Boolean(pendingDelete)}
				onOpenChange={open => {
					if (!open) setPendingDelete(null)
				}}
				size="sm"
				ariaLabel="Confirmar eliminación de tarea"
			>
				<ConfirmationModal
					title="Eliminar tarea"
					description={`¿Seguro que deseas eliminar la tarea "${pendingDelete?.title ?? ''}"?`}
					confirmText="Eliminar tarea"
					cancelText="Cancelar"
					isLoading={deleteMutation.isPending}
					onConfirm={handleConfirmDelete}
					onCancel={() => setPendingDelete(null)}
				/>
			</Dialog>
		</div>
	)
}
