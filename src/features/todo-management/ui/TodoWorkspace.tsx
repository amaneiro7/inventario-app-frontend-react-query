import { useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import {
	resolveTodoUserLabel,
	TODO_PRIORITIES,
	TODO_PRIORITY_BADGE_VARIANT,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	TODO_STATUSES,
	TODO_VISIBILITIES,
	TODO_VISIBILITY_BADGE_VARIANT,
	TODO_VISIBILITY_LABELS,
	type TodoDto
} from '@/entities/todo/domain/todo.types'
import {
	useClaimTodoMutation,
	useDeleteTodoMutation,
	useTodoBatchesList,
	useTodosList
} from '@/entities/todo/infra/useTodoQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import Button, { IconButton } from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { TodoBatchesPanel } from './TodoBatchesPanel'
import { type PreselectedBulkDevice, TodoBulkModal } from './TodoBulkModal'
import { TodoDetailModal } from './TodoDetailModal'
import { TodoFormModal } from './TodoFormModal'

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

	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 300)
	const [statusFilter, setStatusFilter] = useState('')
	const [visibilityFilter, setVisibilityFilter] = useState('')
	const [priorityFilter, setPriorityFilter] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(25)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingTodo, setEditingTodo] = useState<TodoDto | null>(null)
	const [subtaskParentId, setSubtaskParentId] = useState('')
	const [detailTodoId, setDetailTodoId] = useState<string | null>(null)
	const [isBulkOpen, setIsBulkOpen] = useState(() => Boolean(routeState?.openBulkModal && canCreateBulk))
	const [pendingDelete, setPendingDelete] = useState<TodoDto | null>(null)
	const deleteDialogRef = useRef<ModalRef>(null)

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
			<section data-tour="todo-kpis" aria-label="Indicadores de tareas">
				<h2 className="sr-only">Indicadores generales de tareas</h2>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
					<BasicStatCard
						title="Tareas accesibles"
						value={todosQuery.data?.info?.total ?? 0}
						desc="Privadas, equipo y asignadas"
						loading={todosQuery.isLoading}
						icon={
							<Icon
								name="list"
								aria-hidden="true"
								className="text-azul dark:text-azul-300 h-4 w-4"
							/>
						}
					/>
					<BasicStatCard
						title="Pendientes"
						value={pendingSummary.data?.info?.total ?? 0}
						desc="Por iniciar o retomar"
						loading={pendingSummary.isLoading}
						icon={
							<Icon
								name="clock"
								aria-hidden="true"
								className="text-amber-600 h-4 w-4"
							/>
						}
					/>
					<BasicStatCard
						title="Cola de equipo"
						value={teamQueueSummary.data?.info?.total ?? 0}
						desc="Tareas compartidas por unidad"
						loading={teamQueueSummary.isLoading}
						icon={
							<Icon
								name="users"
								aria-hidden="true"
								className="text-emerald-600 h-4 w-4"
							/>
						}
					/>
					<BasicStatCard
						title="Lotes masivos"
						value={batchesSummary.data?.info?.total ?? 0}
						desc="Despliegues por equipos o Excel"
						loading={batchesSummary.isLoading}
						icon={
							<Icon
								name="package"
								aria-hidden="true"
								className="text-azul dark:text-azul-300 h-4 w-4"
							/>
						}
					/>
				</div>
			</section>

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
						{canCreateBulk && (
							<Button
								type="button"
								color="blanco"
								size="content"
								buttonSize="medium"
								text="Lote masivo"
								icon={
									<Icon
										name="package"
										aria-hidden="true"
										className="h-4 w-4"
									/>
								}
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
									<Icon
										name="plusCircle"
										aria-hidden="true"
										className="h-4 w-4"
									/>
								}
								onClick={() => openCreateForm('')}
							/>
						)}
					</div>
				</div>

				<TabsContent value="tasks" className="mt-0 space-y-4">
					<DetailsBoxWrapper data-tour="todo-filters" className="gap-3">
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
							<CompactInput
								id="todo-search-title"
								type="search"
								label="Buscar tarea"
								placeholder="Título de la tarea..."
								value={search}
								onChange={value => {
									setSearch(value)
									setPageNumber(1)
								}}
							/>

							<SoftwareSelectField
								id="todo-filter-status"
								label="Estado"
								value={statusFilter}
								allLabel="Todos"
								options={TODO_STATUSES.filter(s => s !== 'eliminada').map(
									value => ({
										value,
										label: TODO_STATUS_LABELS[value]
									})
								)}
								onValueChange={value => {
									setStatusFilter(value)
									setPageNumber(1)
								}}
							/>

							<SoftwareSelectField
								id="todo-filter-visibility"
								label="Visibilidad"
								value={visibilityFilter}
								allLabel="Todas"
								options={TODO_VISIBILITIES.map(value => ({
									value,
									label: TODO_VISIBILITY_LABELS[value]
								}))}
								onValueChange={value => {
									setVisibilityFilter(value)
									setPageNumber(1)
								}}
							/>

							<SoftwareSelectField
								id="todo-filter-priority"
								label="Prioridad"
								value={priorityFilter}
								allLabel="Todas"
								options={TODO_PRIORITIES.map(value => ({
									value,
									label: TODO_PRIORITY_LABELS[value]
								}))}
								onValueChange={value => {
									setPriorityFilter(value)
									setPageNumber(1)
								}}
							/>
						</div>
					</DetailsBoxWrapper>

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

					<TablePageWrapper>
						<TableScrollContainer
							isFetching={isTodosRefreshing}
							isStaleData={isTodosStaleData}
							className="border-border/70 bg-card rounded-xl border shadow-xs"
						>
							<Table className="w-full" isFetching={isTodosStaleData}>
								<TableHeader>
									<TableRow>
										<TableHead size="xLarge">Tarea</TableHead>
										<TableHead size="small">Prioridad</TableHead>
										<TableHead size="small">Estado</TableHead>
										<TableHead size="small">Visibilidad</TableHead>
										<TableHead size="large">Responsable / Unidad</TableHead>
										<TableHead size="small">Fecha límite</TableHead>
										<TableHead size="large" stickyRight className="text-right">
											Acciones
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{todosQuery.isLoading ? (
										Array.from({ length: 5 }).map((_, index) => (
											<TableRow key={`todo-sk-${index}`}>
												<TableCell size="auto" colSpan={7}>
													<div className="bg-muted h-4 w-full animate-pulse rounded" />
												</TableCell>
											</TableRow>
										))
									) : todosQuery.isError ? (
										<TableCellError />
									) : rows.length === 0 ? (
										<TableCellEmpty />
									) : (
										rows.map(todo => {
											const isClaimable =
												todo.visibility === 'equipo' &&
												!todo.assignedTo &&
												canClaim
											return (
												<TableRow key={todo.id}>
													<TableCell
														size="xLarge"
														className="whitespace-normal py-1.5"
													>
														<div className="flex flex-wrap items-center gap-1.5">
															{todo.visibility === 'privada' && (
																<Icon
																	name="lockIcon"
																	aria-hidden="true"
																	className="text-muted-foreground h-3.5 w-3.5 shrink-0"
																/>
															)}
															<span className="font-semibold">
																{todo.title}
															</span>
														</div>
														{(todo.device ||
															todo.location ||
															todo.batch) && (
															<div className="text-muted-foreground text-[11px]">
																{[
																	todo.device?.computer
																		?.computerName ||
																		todo.device?.serial,
																	todo.location?.name,
																	todo.batch
																		? `Lote: ${todo.batch.name}`
																		: undefined
																]
																	.filter(Boolean)
																	.join(' · ')}
															</div>
														)}
													</TableCell>
													<TableCell size="small">
														<Badge
															variant={
																TODO_PRIORITY_BADGE_VARIANT[
																	todo.priority
																] ?? 'neutral'
															}
															size="sm"
														>
															{TODO_PRIORITY_LABELS[todo.priority] ??
																todo.priority}
														</Badge>
													</TableCell>
													<TableCell size="small">
														<Badge
															variant={
																TODO_STATUS_BADGE_VARIANT[
																	todo.status
																] ?? 'neutral'
															}
															size="sm"
														>
															{TODO_STATUS_LABELS[todo.status] ??
																todo.status}
														</Badge>
													</TableCell>
													<TableCell size="small">
														<Badge
															variant={
																TODO_VISIBILITY_BADGE_VARIANT[
																	todo.visibility
																] ?? 'neutral'
															}
															size="sm"
														>
															{TODO_VISIBILITY_LABELS[
																todo.visibility
															] ?? todo.visibility}
														</Badge>
													</TableCell>
													<TableCell
														size="large"
														className="whitespace-normal py-1"
													>
														<div className="text-xs font-medium">
															{todo.visibility === 'privada'
																? 'Solo tú'
																: resolveTodoUserLabel(
																		todo.assignedUser,
																		todo.assignedTo
																	)}
														</div>
														{todo.unidad && (
															<div className="text-muted-foreground text-[11px]">
																{todo.unidad.name}
															</div>
														)}
													</TableCell>
													<TableCell size="small" className="text-xs">
														{formatIsoDate(todo.dueDate)}
													</TableCell>
													<TableCell
														size="large"
														align="right"
														stickyRight
														className="pe-2"
													>
														<div className="flex flex-wrap items-center justify-end gap-1">
															{isClaimable && (
																<Button
																	type="button"
																	color="primary"
																	size="content"
																	buttonSize="small"
																	disabled={
																		claimMutation.isPending
																	}
																	text="Tomar tarea"
																	onClick={() => {
																		void claimMutation.mutateAsync(
																			{
																				id: todo.id,
																				startImmediately: true
																			}
																		)
																	}}
																/>
															)}
															{canReadDetail && (
																<IconButton
																	label={`Ver detalle de ${todo.title}`}
																	size="sm"
																	color="ghost"
																	onClick={() =>
																		setDetailTodoId(todo.id)
																	}
																	className="text-foreground hover:bg-muted border-transparent"
																	icon={
																		<Icon
																			name="eye"
																			className="h-4 w-4"
																		/>
																	}
																/>
															)}
															{canUpdate && (
																<IconButton
																	label={`Editar ${todo.title}`}
																	size="sm"
																	color="ghost"
																	onClick={() =>
																		openEditForm(todo)
																	}
																	className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
																	icon={
																		<Icon
																			name="edit"
																			className="h-4 w-4"
																		/>
																	}
																/>
															)}
															{canDelete && (
																<IconButton
																	label={`Eliminar ${todo.title}`}
																	size="sm"
																	color="ghost"
																	onClick={() =>
																		setPendingDelete(todo)
																	}
																	className="text-rojo hover:bg-rojo/10 border-transparent"
																	icon={
																		<Icon
																			name="trash"
																			className="h-4 w-4"
																		/>
																	}
																/>
															)}
														</div>
													</TableCell>
												</TableRow>
											)
										})
									)}
								</TableBody>
							</Table>
						</TableScrollContainer>
					</TablePageWrapper>

					<PaginationBar
						total={total}
						currentPage={pageNumber}
						totalPages={totalPages}
						pageSize={pageSize}
						registerOptions={[10, 25, 50]}
						handlePageClick={({ selected }) => setPageNumber(selected + 1)}
						handlePageSize={nextSize => {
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

			{isFormOpen && (
				<TodoFormModal
					key={`form-${editingTodo?.id ?? (subtaskParentId || 'new')}`}
					open={isFormOpen}
					editingTodo={editingTodo}
					defaultParentId={subtaskParentId}
					canCreateTeam={canCreateTeam}
					canAssign={canAssign}
					onClose={() => setIsFormOpen(false)}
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
