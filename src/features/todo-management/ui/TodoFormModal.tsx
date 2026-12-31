import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import type {
	TodoDto,
	TodoPriority,
	TodoStatus
} from '@/entities/todo/domain/todo.types'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import Typography from '@/shared/ui/Typography'
import { TODO_FORM_STATUS_OPTIONS } from '../model/todoFormHelpers'
import { useTodoFormModal } from '../model/useTodoFormModal'
import { TodoAssignmentFields } from './TodoAssignmentFields'

interface TodoFormModalProps {
	open: boolean
	editingTodo: TodoDto | null
	defaultParentId?: string
	defaultDeviceId?: string
	defaultLocationId?: string
	defaultEmployeeId?: string
	canCreateTeam: boolean
	canAssign: boolean
	onClose: () => void
}

export function TodoFormModal({
	open,
	editingTodo,
	defaultParentId = '',
	defaultDeviceId = '',
	defaultLocationId = '',
	defaultEmployeeId = '',
	canCreateTeam,
	canAssign,
	onClose
}: TodoFormModalProps) {
	const {
		dialogRef,
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		priorityOptions,
		unidadOptions,
		userOptions,
		visibilityOptions,
		formValues,
		setFormValues,
		formError,
		formErrorTitle,
		hasConflict,
		isReloadingConflict,
		isSubmitting,
		handleVisibilityChange,
		handleReloadAfterConflict,
		handleSubmit
	} = useTodoFormModal({
		editingTodo,
		defaultParentId,
		defaultDeviceId,
		defaultLocationId,
		defaultEmployeeId,
		canCreateTeam,
		canAssign,
		onClose
	})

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
			formErrorTitle={formErrorTitle}
			isSubmitting={isSubmitting}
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
					onValueChange={handleVisibilityChange}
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
					options={TODO_FORM_STATUS_OPTIONS}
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

			<TodoAssignmentFields
				visibility={formValues.visibility}
				unidadId={formValues.unidadId}
				assignedTo={formValues.assignedTo}
				isAdmin={isAdmin}
				isResolvingUserUnidad={isResolvingUserUnidad}
				userUnidadId={userUnidadId}
				canCreateTeam={canCreateTeam}
				canAssign={canAssign}
				unidadOptions={unidadOptions}
				userOptions={userOptions}
				onUnidadChange={unidadId => setFormValues(prev => ({ ...prev, unidadId }))}
				onAssignedToChange={assignedTo => setFormValues(prev => ({ ...prev, assignedTo }))}
			/>

			<div className="space-y-1">
				<DeviceCombobox
					name="deviceId"
					label="Equipo asociado (opcional)"
					value={formValues.deviceId}
					handleChange={(_, value) =>
						setFormValues(prev => ({ ...prev, deviceId: String(value) }))
					}
				/>
				{allowedCategoryIds !== null && (
					<Typography
						variant="p"
						option="tiny"
						color="gray-600"
						className="text-[11px] dark:text-slate-400"
					>
						Lista de equipos filtrada automáticamente según tus categorías permitidas
						(política ABAC).
					</Typography>
				)}
			</div>

			{!formValues.id && (
				<CompactTextarea
					id="todo-form-checklist"
					label="Checklist inicial (opcional, un paso por línea)"
					rows={3}
					placeholder={
						'Verificar respaldo de datos\nAplicar paquete estándar de software\nValidar conectividad y cierre'
					}
					value={formValues.checklistItemsText}
					onChange={value =>
						setFormValues(prev => ({ ...prev, checklistItemsText: value }))
					}
				/>
			)}
		</SoftwareModalFrame>
	)
}
