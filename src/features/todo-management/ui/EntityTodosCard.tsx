import { useState } from 'react'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import {
	resolveTodoUserLabel,
	TODO_PRIORITY_BADGE_VARIANT,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	TODO_VISIBILITY_BADGE_VARIANT,
	TODO_VISIBILITY_LABELS,
	type TodoDto
} from '@/entities/todo/domain/todo.types'
import { useClaimTodoMutation, useTodosList } from '@/entities/todo/infra/useTodoQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { Icon } from '@/shared/ui/icon/Icon'
import { TodoDetailModal } from './TodoDetailModal'
import { TodoFormModal } from './TodoFormModal'

export type EntityTodoContextType = 'device' | 'employee' | 'location'

interface EntityTodosCardProps {
	entityType: EntityTodoContextType
	entityId: string
	entityLabel?: string
	className?: string
}

const CONTEXT_TITLE_MAP: Record<EntityTodoContextType, string> = {
	device: 'Tareas vinculadas al equipo',
	employee: 'Tareas vinculadas al empleado',
	location: 'Tareas vinculadas a la ubicación'
}

export function EntityTodosCard({
	entityType,
	entityId,
	entityLabel,
	className
}: EntityTodosCardProps) {
	const { hasPermission } = usePermissionCheck()
	const canReadList = hasPermission(PERMISSIONS.TODOS.READ_LIST)
	const canReadDetail = hasPermission(PERMISSIONS.TODOS.READ)
	const canCreate = hasPermission(PERMISSIONS.TODOS.CREATE)
	const canCreateTeam = hasPermission(PERMISSIONS.TODOS.CREATE_TEAM)
	const canAssign = hasPermission(PERMISSIONS.TODOS.ASSIGN)
	const canClaim = hasPermission(PERMISSIONS.TODOS.CLAIM)
	const canUpdate = hasPermission(PERMISSIONS.TODOS.UPDATE)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingTodo, setEditingTodo] = useState<TodoDto | null>(null)
	const [subtaskParentId, setSubtaskParentId] = useState('')
	const [detailTodoId, setDetailTodoId] = useState<string | null>(null)

	const todosQuery = useTodosList(
		{
			pageSize: 10,
			deviceId: entityType === 'device' ? entityId : undefined,
			employeeId: entityType === 'employee' ? entityId : undefined,
			locationId: entityType === 'location' ? entityId : undefined
		},
		Boolean(canReadList && entityId)
	)
	const claimMutation = useClaimTodoMutation()

	if (!canReadList || !entityId) {
		return null
	}

	const todos = todosQuery.data?.data ?? []
	const total = todosQuery.data?.info?.total ?? todos.length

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

	return (
		<div data-tour="entity-todos" className={className}>
			<CardDetail
				title={`${CONTEXT_TITLE_MAP[entityType]} (${todosQuery.isLoading ? '...' : total})`}
				icon={<Icon name="list" aria-hidden="true" className="h-5 w-5" />}
				headerAction={
					<div className="flex flex-wrap items-center gap-2">
						{canCreate && (
							<Button
								type="button"
								color="primary"
								size="content"
								buttonSize="small"
								text="Nueva tarea"
								icon={
									<Icon
										name="plusCircle"
										aria-hidden="true"
										className="h-3.5 w-3.5"
									/>
								}
								onClick={() => openCreateForm('')}
							/>
						)}
						<LinkAsButton
							to="/todos"
							text="Ver módulo To-Do"
							color="blanco"
							buttonSize="small"
						/>
					</div>
				}
			>
				{todosQuery.isLoading ? (
					<div className="space-y-2" aria-label="Cargando tareas vinculadas">
						<div className="bg-muted h-10 animate-pulse rounded-lg" />
						<div className="bg-muted h-10 animate-pulse rounded-lg" />
					</div>
				) : todosQuery.isError ? (
					<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
						<p className="text-destructive">
							No se pudieron cargar las tareas vinculadas.
						</p>
						<Button
							type="button"
							color="blanco"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={() => {
								void todosQuery.refetch()
							}}
						/>
					</div>
				) : todos.length === 0 ? (
					<p className="text-muted-foreground text-xs">
						No hay tareas pendientes registradas para{' '}
						<strong className="text-foreground">
							{entityLabel || 'este registro'}
						</strong>
						.
					</p>
				) : (
					<ul className="divide-border divide-y">
						{todos.map(todo => {
							const isClaimable =
								todo.visibility === 'equipo' && !todo.assignedTo && canClaim
							return (
								<li
									key={todo.id}
									className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
								>
									<div className="min-w-0 flex-1 space-y-1">
										<div className="flex flex-wrap items-center gap-1.5">
											{todo.visibility === 'privada' && (
												<Icon
													name="lockIcon"
													aria-hidden="true"
													className="text-muted-foreground h-3.5 w-3.5 shrink-0"
												/>
											)}
											<span className="text-foreground text-xs font-semibold">
												{todo.title}
											</span>
											<Badge
												variant={
													TODO_STATUS_BADGE_VARIANT[todo.status] ??
													'neutral'
												}
												size="sm"
											>
												{TODO_STATUS_LABELS[todo.status] ?? todo.status}
											</Badge>
											<Badge
												variant={
													TODO_PRIORITY_BADGE_VARIANT[todo.priority] ??
													'neutral'
												}
												size="sm"
											>
												{TODO_PRIORITY_LABELS[todo.priority] ??
													todo.priority}
											</Badge>
											<Badge
												variant={
													TODO_VISIBILITY_BADGE_VARIANT[
														todo.visibility
													] ?? 'neutral'
												}
												size="sm"
											>
												{TODO_VISIBILITY_LABELS[todo.visibility] ??
													todo.visibility}
											</Badge>
										</div>
										<p className="text-muted-foreground text-[11px]">
											{[
												todo.visibility === 'privada'
													? 'Solo tú'
													: resolveTodoUserLabel(
															todo.assignedUser,
															todo.assignedTo
														),
												todo.dueDate
													? `Vence: ${formatIsoDate(todo.dueDate)}`
													: undefined
											]
												.filter(Boolean)
												.join(' · ')}
										</p>
									</div>

									<div className="flex flex-wrap items-center gap-1.5">
										{isClaimable && (
											<Button
												type="button"
												color="primary"
												size="content"
												buttonSize="small"
												disabled={claimMutation.isPending}
												text="Tomar tarea"
												onClick={() => {
													void claimMutation.mutateAsync({
														id: todo.id,
														startImmediately: true
													})
												}}
											/>
										)}
										{canReadDetail && (
											<Button
												type="button"
												color="blanco"
												size="content"
												buttonSize="small"
												text="Ver detalle"
												onClick={() => setDetailTodoId(todo.id)}
											/>
										)}
									</div>
								</li>
							)
						})}
					</ul>
				)}
			</CardDetail>

			{isFormOpen && (
				<TodoFormModal
					key={`entity-todo-form-${editingTodo?.id ?? (subtaskParentId || 'new')}`}
					open={isFormOpen}
					editingTodo={editingTodo}
					defaultParentId={subtaskParentId}
					defaultDeviceId={entityType === 'device' ? entityId : ''}
					defaultLocationId={entityType === 'location' ? entityId : ''}
					defaultEmployeeId={entityType === 'employee' ? entityId : ''}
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
		</div>
	)
}
