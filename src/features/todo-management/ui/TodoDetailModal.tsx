import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import {
	resolveTodoUserLabel,
	TODO_PRIORITY_BADGE_VARIANT,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	TODO_STATUSES,
	TODO_VISIBILITY_BADGE_VARIANT,
	TODO_VISIBILITY_LABELS,
	type TodoDto,
	type TodoStatus
} from '@/entities/todo/domain/todo.types'
import {
	useAddTodoChecklistMutation,
	useAddTodoCommentMutation,
	useClaimTodoMutation,
	useDeleteTodoChecklistMutation,
	useSaveTodoMutation,
	useTodoDetail,
	useUpdateTodoChecklistMutation
} from '@/entities/todo/infra/useTodoQueries'
import { buildDetailPath } from '@/features/entity-detail/model/detailFormatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button, { IconButton } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import Typography from '@/shared/ui/Typography'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'

interface TodoDetailModalProps {
	todoId: string | null
	open: boolean
	canUpdate: boolean
	canClaim: boolean
	canCreateSubtask: boolean
	onClose: () => void
	onEdit: (todo: TodoDto) => void
	onCreateSubtask: (parentTodo: TodoDto) => void
}

const STATUS_OPTIONS = TODO_STATUSES.filter(s => s !== 'eliminada').map(value => ({
	value,
	label: TODO_STATUS_LABELS[value]
}))

export function TodoDetailModal({
	todoId,
	open,
	canUpdate,
	canClaim,
	canCreateSubtask,
	onClose,
	onEdit,
	onCreateSubtask
}: TodoDetailModalProps) {
	const dialogRef = useRef<ModalRef>(null)
	const titleId = useId()
	const [newChecklistLabel, setNewChecklistLabel] = useState('')
	const [newCommentBody, setNewCommentBody] = useState('')
	const [startImmediately, setStartImmediately] = useState(true)
	const [conflictError, setConflictError] = useState<string | null>(null)

	const detailQuery = useTodoDetail(todoId ?? undefined, open)
	const saveMutation = useSaveTodoMutation()
	const claimMutation = useClaimTodoMutation()
	const addChecklistMutation = useAddTodoChecklistMutation()
	const updateChecklistMutation = useUpdateTodoChecklistMutation()
	const deleteChecklistMutation = useDeleteTodoChecklistMutation()
	const addCommentMutation = useAddTodoCommentMutation()

	const todo = detailQuery.data

	const handleStatusChange = async (nextStatus: TodoStatus) => {
		if (!todo || nextStatus === todo.status) return
		setConflictError(null)
		try {
			await saveMutation.mutateAsync({
				id: todo.id,
				payload: { status: nextStatus, version: todo.version }
			})
		} catch (err) {
			if (err instanceof ConflictError) {
				setConflictError(err.message)
			}
		}
	}

	const handleClaim = async () => {
		if (!todo) return
		setConflictError(null)
		await claimMutation.mutateAsync({ id: todo.id, startImmediately })
	}

	const handleAddChecklist = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const label = newChecklistLabel.trim()
		if (!todo || !label) return
		await addChecklistMutation.mutateAsync({ todoId: todo.id, label })
		setNewChecklistLabel('')
	}

	const handleAddComment = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const body = newCommentBody.trim()
		if (!todo || !body) return
		await addCommentMutation.mutateAsync({ todoId: todo.id, body })
		setNewCommentBody('')
	}

	const canShowClaim =
		Boolean(todo) &&
		todo?.visibility === 'equipo' &&
		!todo.assignedTo &&
		canClaim

	return (
		<Dialog
			ref={dialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			size="xl"
			ariaLabelledBy={titleId}
		>
			<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
				<div className="min-w-0 space-y-1">
					<Typography id={titleId} variant="h3" color="white" className="truncate">
						{todo?.title ?? 'Detalle de tarea'}
					</Typography>
					{todo && (
						<div className="flex flex-wrap items-center gap-1.5">
							<Badge
								variant={TODO_STATUS_BADGE_VARIANT[todo.status] ?? 'neutral'}
								size="sm"
							>
								{TODO_STATUS_LABELS[todo.status] ?? todo.status}
							</Badge>
							<Badge
								variant={TODO_PRIORITY_BADGE_VARIANT[todo.priority] ?? 'neutral'}
								size="sm"
							>
								{TODO_PRIORITY_LABELS[todo.priority] ?? todo.priority}
							</Badge>
							<Badge
								variant={
									TODO_VISIBILITY_BADGE_VARIANT[todo.visibility] ?? 'neutral'
								}
								size="sm"
							>
								{TODO_VISIBILITY_LABELS[todo.visibility] ?? todo.visibility}
							</Badge>
						</div>
					)}
				</div>

				<div className="flex shrink-0 items-center gap-1">
					{todo && canUpdate && (
						<Button
							type="button"
							color="blanco"
							size="content"
							buttonSize="small"
							text="Editar"
							onClick={() => {
								onClose()
								onEdit(todo)
							}}
						/>
					)}
					<IconButton
						label="Cerrar detalle de tarea"
						size="sm"
						color="ghost"
						onClick={onClose}
						className="border-transparent text-white/80 hover:bg-white/10 hover:text-white"
						icon={<Icon name="x" className="h-4 w-4" />}
					/>
				</div>
			</div>

			<div className="max-h-[75vh] space-y-4 overflow-y-auto p-5">
				{detailQuery.isLoading ? (
					<div className="space-y-3" aria-label="Cargando detalle de tarea">
						<div className="bg-muted h-16 animate-pulse rounded-lg" />
						<div className="bg-muted h-28 animate-pulse rounded-lg" />
					</div>
				) : detailQuery.isError || !todo ? (
					<Alert variant="destructive">
						<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h4">No se pudo cargar la tarea</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>
								La tarea no existe, es privada de otro usuario o ocurrió un error.
							</span>
							<Button
								type="button"
								color="blancoRed"
								size="content"
								buttonSize="small"
								text="Reintentar"
								onClick={() => {
									void detailQuery.refetch()
								}}
							/>
						</AlertDescription>
					</Alert>
				) : (
					<>
						{conflictError && (
							<Alert variant="warning">
								<Icon
									name="alertTriangle"
									aria-hidden="true"
									className="h-4 w-4"
								/>
								<AlertTitle as="h4">Conflicto de versión (409)</AlertTitle>
								<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
									<span>{conflictError}</span>
									<Button
										type="button"
										color="orange"
										size="content"
										buttonSize="small"
										text="Recargar tarea"
										onClick={() => {
											setConflictError(null)
											void detailQuery.refetch()
										}}
									/>
								</AlertDescription>
							</Alert>
						)}

						{canShowClaim && (
							<div className="border-azul/30 bg-azul/5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
								<div>
									<p className="text-foreground text-xs font-semibold">
										Tarea en cola de equipo sin responsable
									</p>
									<p className="text-muted-foreground text-[11px]">
										Tómala para asignártela y comenzar a gestionarla.
									</p>
								</div>
								<div className="flex flex-wrap items-center gap-3">
									<Checkbox
										text="Iniciar en progreso"
										name="claimStartImmediately"
										value={startImmediately}
										onChange={event =>
											setStartImmediately(event.target.checked)
										}
									/>
									<Button
										type="button"
										color="primary"
										size="content"
										buttonSize="small"
										disabled={claimMutation.isPending}
										text={
											claimMutation.isPending ? 'Tomando...' : 'Tomar tarea'
										}
										onClick={() => {
											void handleClaim()
										}}
									/>
								</div>
							</div>
						)}

						<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
							<div className="border-border/70 bg-muted/20 space-y-2 rounded-xl border p-3 md:col-span-2">
								<p className="text-muted-foreground text-xs font-semibold">
									Descripción
								</p>
								<p className="text-foreground text-sm whitespace-pre-wrap">
									{todo.description || 'Sin descripción registrada.'}
								</p>

								<div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 border-t pt-2 text-xs">
									<span>
										<strong>Creada por:</strong>{' '}
										{resolveTodoUserLabel(todo.creator, todo.createdBy)}
									</span>
									<span>
										<strong>Responsable:</strong>{' '}
										{resolveTodoUserLabel(todo.assignedUser, todo.assignedTo)}
									</span>
									{todo.unidad && (
										<span>
											<strong>Unidad:</strong> {todo.unidad.name}
										</span>
									)}
									<span>
										<strong>Vence:</strong> {formatIsoDate(todo.dueDate)}
									</span>
									{todo.batch && (
										<span>
											<strong>Lote:</strong> {todo.batch.name}
										</span>
									)}
								</div>

								{(todo.deviceId || todo.locationId || todo.employeeId) && (
									<div className="flex flex-wrap gap-2 pt-1 text-xs">
										{todo.deviceId && (
											<Link
												to={buildDetailPath('device', todo.deviceId)}
												onClick={onClose}
												className="text-azul dark:text-azul-300 font-medium hover:underline"
											>
												Equipo:{' '}
												{todo.device?.computer?.computerName ||
													todo.device?.serial ||
													todo.deviceId}
											</Link>
										)}
										{todo.locationId && (
											<Link
												to={buildDetailPath('location', todo.locationId)}
												onClick={onClose}
												className="text-azul dark:text-azul-300 font-medium hover:underline"
											>
												Ubicación: {todo.location?.name ?? todo.locationId}
											</Link>
										)}
										{todo.employeeId && (
											<Link
												to={buildDetailPath('employee', todo.employeeId)}
												onClick={onClose}
												className="text-azul dark:text-azul-300 font-medium hover:underline"
											>
												Empleado:{' '}
												{todo.employee?.userName ?? todo.employeeId}
											</Link>
										)}
									</div>
								)}
							</div>

							<div className="border-border/70 bg-muted/20 space-y-3 rounded-xl border p-3">
								<SoftwareSelectField
									inModal
									id="todo-detail-quick-status"
									label="Cambiar estado"
									value={todo.status}
									disabled={!canUpdate || saveMutation.isPending}
									options={STATUS_OPTIONS}
									onValueChange={next => {
										void handleStatusChange(next as TodoStatus)
									}}
								/>
								<p className="text-muted-foreground font-mono text-[11px]">
									Versión actual: v{todo.version}
								</p>
							</div>
						</div>

						{/* Checklist */}
						<div className="border-border/70 space-y-3 rounded-xl border p-3">
							<div className="flex items-center justify-between gap-2">
								<p className="text-foreground text-xs font-semibold">
									Checklist ({todo.checklistItems?.filter(i => i.isCompleted).length ?? 0}/
									{todo.checklistItems?.length ?? 0})
								</p>
							</div>

							{todo.checklistItems && todo.checklistItems.length > 0 ? (
								<ul className="divide-border/60 divide-y">
									{todo.checklistItems.map(item => (
										<li
											key={item.id}
											className="flex items-center justify-between gap-2 py-1.5"
										>
											<label className="flex flex-1 cursor-pointer items-center gap-2 text-xs">
												<input
													type="checkbox"
													checked={item.isCompleted}
													disabled={!canUpdate}
													onChange={event => {
														void updateChecklistMutation.mutateAsync({
															todoId: todo.id,
															itemId: item.id,
															isCompleted: event.target.checked
														})
													}}
													className="accent-azul h-4 w-4 rounded"
												/>
												<span
													className={
														item.isCompleted
															? 'text-muted-foreground line-through'
															: 'text-foreground'
													}
												>
													{item.label}
												</span>
											</label>
											{canUpdate && (
												<IconButton
													label={`Eliminar ítem ${item.label}`}
													size="sm"
													color="ghost"
													onClick={() => {
														void deleteChecklistMutation.mutateAsync({
															todoId: todo.id,
															itemId: item.id
														})
													}}
													className="text-rojo hover:bg-rojo/10 border-transparent"
													icon={<Icon name="trash" className="h-3.5 w-3.5" />}
												/>
											)}
										</li>
									))}
								</ul>
							) : (
								<p className="text-muted-foreground text-xs">
									Sin pasos en el checklist.
								</p>
							)}

							{canUpdate && (
								<form
									onSubmit={event => {
										void handleAddChecklist(event)
									}}
									className="flex flex-wrap items-end gap-2"
								>
									<div className="min-w-48 flex-1">
										<CompactInput
											id="todo-new-checklist-item"
											label="Nuevo paso"
											placeholder="Agregar paso al checklist..."
											value={newChecklistLabel}
											onChange={setNewChecklistLabel}
										/>
									</div>
									<Button
										type="submit"
										color="blanco"
										size="content"
										buttonSize="medium"
										disabled={
											!newChecklistLabel.trim() ||
											addChecklistMutation.isPending
										}
										text="Agregar"
									/>
								</form>
							)}
						</div>

						{/* Subtareas */}
						<div className="border-border/70 space-y-2 rounded-xl border p-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="text-foreground text-xs font-semibold">
									Subtareas ({todo.subtasks?.length ?? 0})
								</p>
								{canCreateSubtask && (
									<Button
										type="button"
										color="blanco"
										size="content"
										buttonSize="small"
										text="Agregar subtarea"
										icon={
											<Icon
												name="plusCircle"
												aria-hidden="true"
												className="h-3.5 w-3.5"
											/>
										}
										onClick={() => {
											onClose()
											onCreateSubtask(todo)
										}}
									/>
								)}
							</div>
							{todo.subtasks && todo.subtasks.length > 0 ? (
								<ul className="divide-border/60 divide-y">
									{todo.subtasks.map(sub => (
										<li
											key={sub.id}
											className="flex items-center justify-between gap-2 py-1.5 text-xs"
										>
											<span className="font-medium">{sub.title}</span>
											<Badge
												variant={
													TODO_STATUS_BADGE_VARIANT[sub.status] ??
													'neutral'
												}
												size="sm"
											>
												{TODO_STATUS_LABELS[sub.status] ?? sub.status}
											</Badge>
										</li>
									))}
								</ul>
							) : (
								<p className="text-muted-foreground text-xs">
									Sin subtareas vinculadas.
								</p>
							)}
						</div>

						{/* Comentarios */}
						<div className="border-border/70 space-y-3 rounded-xl border p-3">
							<p className="text-foreground text-xs font-semibold">
								Comentarios ({todo.comments?.length ?? 0})
							</p>
							{todo.comments && todo.comments.length > 0 ? (
								<ul className="space-y-2">
									{todo.comments.map(comment => (
										<li
											key={comment.id}
											className="bg-muted/30 rounded-lg border p-2.5 text-xs"
										>
											<div className="text-muted-foreground mb-1 flex items-center justify-between gap-2 text-[11px]">
												<span className="text-foreground font-semibold">
													{resolveTodoUserLabel(
														comment.author ?? comment.user,
														comment.userId
													)}
												</span>
												<span>{formatIsoDate(comment.createdAt)}</span>
											</div>
											<p className="text-foreground whitespace-pre-wrap">
												{comment.body}
											</p>
										</li>
									))}
								</ul>
							) : (
								<p className="text-muted-foreground text-xs">
									Sin comentarios aún.
								</p>
							)}

							<form
								onSubmit={event => {
									void handleAddComment(event)
								}}
								className="space-y-2"
							>
								<CompactTextarea
									id="todo-new-comment"
									label="Agregar comentario"
									rows={2}
									placeholder="Escribe una actualización o nota de progreso..."
									value={newCommentBody}
									onChange={setNewCommentBody}
								/>
								<div className="flex justify-end">
									<Button
										type="submit"
										color="primary"
										size="content"
										buttonSize="small"
										disabled={
											!newCommentBody.trim() || addCommentMutation.isPending
										}
										text={
											addCommentMutation.isPending
												? 'Publicando...'
												: 'Comentar'
										}
									/>
								</div>
							</form>
						</div>
					</>
				)}
			</div>
		</Dialog>
	)
}
