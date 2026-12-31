import { Link } from 'react-router-dom'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import {
	resolveTodoUserLabel,
	TODO_PRIORITY_BADGE_VARIANT,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	TODO_VISIBILITY_BADGE_VARIANT,
	TODO_VISIBILITY_LABELS,
	type TodoDto,
	type TodoStatus
} from '@/entities/todo/domain/todo.types'
import { buildDetailPath } from '@/features/entity-detail/model/detailFormatters'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button, { IconButton } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog } from '@/shared/ui/Modal/Modal'
import Typography from '@/shared/ui/Typography'
import { TODO_FORM_STATUS_OPTIONS } from '../model/todoFormHelpers'
import { useTodoDetailModal } from '../model/useTodoDetailModal'
import { TodoDetailChecklist } from './TodoDetailChecklist'
import { TodoDetailComments } from './TodoDetailComments'
import { TodoDetailSubtasks } from './TodoDetailSubtasks'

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
	const {
		dialogRef,
		titleId,
		todo,
		detailQuery,
		startImmediately,
		setStartImmediately,
		conflictError,
		canShowClaim,
		isUpdatingStatus,
		isClaiming,
		handleStatusChange,
		handleClaim,
		reloadAfterConflict
	} = useTodoDetailModal({ todoId, open, canClaim })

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
								<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
								<AlertTitle as="h4">Conflicto de versión (409)</AlertTitle>
								<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
									<span>{conflictError}</span>
									<Button
										type="button"
										color="orange"
										size="content"
										buttonSize="small"
										text="Recargar tarea"
										onClick={reloadAfterConflict}
									/>
								</AlertDescription>
							</Alert>
						)}

						{canShowClaim && (
							<div className="border-azul/30 bg-azul/5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
								<div>
									<Typography variant="p" option="tiny" weight="semibold">
										Tarea en cola de equipo sin responsable
									</Typography>
									<Typography
										variant="p"
										option="tiny"
										color="gray-600"
										className="text-[11px] dark:text-slate-400"
									>
										Tómala para asignártela y comenzar a gestionarla.
									</Typography>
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
										disabled={isClaiming}
										text={isClaiming ? 'Tomando...' : 'Tomar tarea'}
										onClick={() => {
											void handleClaim()
										}}
									/>
								</div>
							</div>
						)}

						<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
							<div className="border-border/70 bg-muted/20 space-y-2 rounded-xl border p-3 md:col-span-2">
								<Typography
									variant="p"
									option="tiny"
									weight="semibold"
									color="gray-600"
									className="dark:text-slate-400"
								>
									Descripción
								</Typography>
								<Typography
									variant="p"
									option="small"
									color="foreground"
									className="whitespace-pre-wrap"
								>
									{todo.description || 'Sin descripción registrada.'}
								</Typography>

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
									disabled={!canUpdate || isUpdatingStatus}
									options={TODO_FORM_STATUS_OPTIONS}
									onValueChange={next => {
										void handleStatusChange(next as TodoStatus)
									}}
								/>
								<Typography
									variant="p"
									option="tiny"
									color="gray-600"
									className="font-mono text-[11px] dark:text-slate-400"
								>
									Versión actual: v{todo.version}
								</Typography>
							</div>
						</div>

						<TodoDetailChecklist
							todoId={todo.id}
							items={todo.checklistItems ?? []}
							canUpdate={canUpdate}
						/>

						<TodoDetailSubtasks
							todo={todo}
							canCreateSubtask={canCreateSubtask}
							onCreateSubtask={parent => {
								onClose()
								onCreateSubtask(parent)
							}}
						/>

						<TodoDetailComments todoId={todo.id} comments={todo.comments ?? []} />
					</>
				)}
			</div>
		</Dialog>
	)
}
