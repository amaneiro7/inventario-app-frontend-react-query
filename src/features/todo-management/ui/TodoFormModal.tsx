import { useMemo, useRef, useState } from 'react'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import {
	buildCreateTodoPayload,
	buildUpdateTodoPayload,
	mapTodoDtoToForm,
	TODO_PRIORITIES,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_LABELS,
	TODO_STATUSES,
	TODO_VISIBILITY_LABELS,
	type TodoDto,
	type TodoFormValues,
	type TodoPriority,
	type TodoStatus,
	type TodoVisibility,
	validateTodoForm
} from '@/entities/todo/domain/todo.types'
import { todoApi } from '@/entities/todo/infra/todoApi'
import { useSaveTodoMutation } from '@/entities/todo/infra/useTodoQueries'
import { useGetAllUser } from '@/entities/user/infra/hooks/useGetAlUser'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'

interface TodoFormModalProps {
	open: boolean
	editingTodo: TodoDto | null
	defaultParentId?: string
	canCreateTeam: boolean
	canAssign: boolean
	onClose: () => void
}

const INITIAL_TODO_FORM: TodoFormValues = {
	title: '',
	description: '',
	parentId: '',
	status: 'pendiente',
	visibility: 'privada',
	priority: 'MEDIUM',
	dueDate: '',
	unidadId: '',
	assignedTo: '',
	deviceId: '',
	locationId: '',
	employeeId: '',
	checklistItemsText: '',
	version: 0
}

export function TodoFormModal({
	open,
	editingTodo,
	defaultParentId = '',
	canCreateTeam,
	canAssign,
	onClose
}: TodoFormModalProps) {
	const dialogRef = useRef<ModalRef>(null)
	const [formValues, setFormValues] = useState<TodoFormValues>(() =>
		editingTodo
			? mapTodoDtoToForm(editingTodo)
			: {
					...INITIAL_TODO_FORM,
					parentId: defaultParentId
				}
	)
	const [formError, setFormError] = useState<string | null>(null)
	const [hasConflict, setHasConflict] = useState(false)
	const [isReloadingConflict, setIsReloadingConflict] = useState(false)

	const unidadesQuery = useGetAllUnidad({
		pageNumber: 1,
		pageSize: 500,
		orderBy: 'name',
		orderType: OrderTypes.ASC
	})
	const usersQuery = useGetAllUser({})
	const saveMutation = useSaveTodoMutation()

	const visibilityOptions = useMemo(() => {
		const opts: Array<{ value: TodoVisibility; label: string }> = [
			{ value: 'privada', label: TODO_VISIBILITY_LABELS.privada }
		]
		if (canCreateTeam || editingTodo?.visibility === 'equipo') {
			opts.push({ value: 'equipo', label: TODO_VISIBILITY_LABELS.equipo })
		}
		if (canAssign || editingTodo?.visibility === 'asignada') {
			opts.push({ value: 'asignada', label: TODO_VISIBILITY_LABELS.asignada })
		}
		return opts
	}, [canCreateTeam, canAssign, editingTodo?.visibility])

	const statusOptions = useMemo(
		() =>
			TODO_STATUSES.filter(s => s !== 'eliminada').map(value => ({
				value,
				label: TODO_STATUS_LABELS[value]
			})),
		[]
	)

	const priorityOptions = useMemo(
		() =>
			TODO_PRIORITIES.map(value => ({
				value,
				label: TODO_PRIORITY_LABELS[value]
			})),
		[]
	)

	const unidadOptions = useMemo(
		() =>
			(unidadesQuery.data?.data ?? []).map(u => ({
				value: u.id,
				label: u.name
			})),
		[unidadesQuery.data?.data]
	)

	const userOptions = useMemo(
		() =>
			(usersQuery.data?.data ?? []).map(u => ({
				value: u.id,
				label: u.employee
					? `${[u.employee.name, u.employee.lastName].filter(Boolean).join(' ')} (@${u.userName})`
					: u.userName
			})),
		[usersQuery.data?.data]
	)

	const isPrivate = formValues.visibility === 'privada'

	const handleReloadAfterConflict = async () => {
		if (!formValues.id) return
		setIsReloadingConflict(true)
		try {
			const fresh = await todoApi.getTodoById(formValues.id)
			setFormValues(mapTodoDtoToForm(fresh))
			setFormError(null)
			setHasConflict(false)
		} catch (err) {
			setFormError(
				err instanceof Error ? err.message : 'No se pudo recargar la tarea actual.'
			)
		} finally {
			setIsReloadingConflict(false)
		}
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateTodoForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		setHasConflict(false)

		try {
			if (formValues.id) {
				await saveMutation.mutateAsync({
					id: formValues.id,
					payload: buildUpdateTodoPayload(formValues)
				})
			} else {
				await saveMutation.mutateAsync({
					payload: buildCreateTodoPayload(formValues)
				})
			}
			onClose()
		} catch (err) {
			if (err instanceof ConflictError) {
				setHasConflict(true)
			}
			setFormError(err instanceof Error ? err.message : 'No se pudo guardar la tarea.')
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={dialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			title={formValues.id ? 'Editar tarea' : 'Nueva tarea'}
			subtitle={
				formValues.parentId
					? 'Creando subtarea vinculada a una tarea padre.'
					: 'Organiza pendientes personales, colas de equipo o asignaciones directas.'
			}
			formError={hasConflict ? null : formError}
			isSubmitting={saveMutation.isPending}
			submitText={formValues.id ? 'Guardar cambios' : 'Crear tarea'}
			onSubmit={handleSubmit}
			onClose={onClose}
			size="lg"
		>
			{hasConflict && (
				<Alert variant="warning">
					<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h4">Conflicto de versión (409)</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>
							{formError ||
								'Otro usuario actualizó esta tarea. Recarga los datos antes de guardar.'}
						</span>
						<Button
							type="button"
							color="orange"
							size="content"
							buttonSize="small"
							disabled={isReloadingConflict}
							text={isReloadingConflict ? 'Recargando...' : 'Recargar tarea'}
							onClick={() => {
								void handleReloadAfterConflict()
							}}
						/>
					</AlertDescription>
				</Alert>
			)}

			<CompactInput
				id="todo-form-title"
				label="Título de la tarea"
				required
				placeholder="Ej. Actualizar antivirus en estaciones de caja"
				value={formValues.title}
				onChange={value => setFormValues(prev => ({ ...prev, title: value }))}
			/>

			<CompactTextarea
				id="todo-form-description"
				label="Descripción"
				rows={3}
				placeholder="Describe los pasos a ejecutar, requisitos previos o criterios de cierre..."
				value={formValues.description}
				onChange={value => setFormValues(prev => ({ ...prev, description: value }))}
			/>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<SoftwareSelectField
					inModal
					id="todo-form-visibility"
					label="Visibilidad"
					value={formValues.visibility}
					options={visibilityOptions}
					onValueChange={value =>
						setFormValues(prev => ({
							...prev,
							visibility: value as TodoVisibility,
							...(value === 'privada' ? { unidadId: '', assignedTo: '' } : {})
						}))
					}
				/>

				<SoftwareSelectField
					inModal
					id="todo-form-priority"
					label="Prioridad"
					value={formValues.priority}
					options={priorityOptions}
					onValueChange={value =>
						setFormValues(prev => ({ ...prev, priority: value as TodoPriority }))
					}
				/>

				<SoftwareSelectField
					inModal
					id="todo-form-status"
					label="Estado"
					value={formValues.status}
					options={statusOptions}
					onValueChange={value =>
						setFormValues(prev => ({ ...prev, status: value as TodoStatus }))
					}
				/>

				<CompactInput
					id="todo-form-due-date"
					type="date"
					label="Fecha límite"
					value={formValues.dueDate}
					onChange={value => setFormValues(prev => ({ ...prev, dueDate: value }))}
				/>
			</div>

			{isPrivate ? (
				<Alert variant="info">
					<Icon name="lockIcon" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h4">Tarea privada cifrada</AlertTitle>
					<AlertDescription>
						Solo tú puedes ver, editar o comentar esta tarea. No se asigna a unidades ni
						usuarios y no genera registros en el historial.
					</AlertDescription>
				</Alert>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<SoftwareSelectField
						inModal
						id="todo-form-unidad"
						label={
							formValues.visibility === 'equipo'
								? 'Unidad de equipo *'
								: 'Unidad (opcional)'
						}
						placeholder="Selecciona una unidad..."
						value={formValues.unidadId}
						allLabel={formValues.visibility === 'equipo' ? undefined : 'Sin unidad'}
						options={unidadOptions}
						onValueChange={value =>
							setFormValues(prev => ({ ...prev, unidadId: value }))
						}
					/>

					<SoftwareSelectField
						inModal
						id="todo-form-assignee"
						label={
							formValues.visibility === 'asignada'
								? 'Responsable asignado *'
								: 'Responsable (opcional en cola)'
						}
						placeholder="Selecciona un responsable..."
						value={formValues.assignedTo}
						allLabel={
							formValues.visibility === 'asignada'
								? undefined
								: 'Sin responsable (en cola)'
						}
						disabled={!canAssign && formValues.visibility === 'equipo'}
						options={userOptions}
						onValueChange={value =>
							setFormValues(prev => ({ ...prev, assignedTo: value }))
						}
					/>
				</div>
			)}

			{!formValues.id && (
				<CompactTextarea
					id="todo-form-checklist"
					label="Checklist inicial (opcional, un paso por línea)"
					rows={3}
					placeholder={'Verificar respaldo de datos\nAplicar paquete estándar de software\nValidar conectividad y cierre'}
					value={formValues.checklistItemsText}
					onChange={value =>
						setFormValues(prev => ({ ...prev, checklistItemsText: value }))
					}
				/>
			)}
		</SoftwareModalFrame>
	)
}
