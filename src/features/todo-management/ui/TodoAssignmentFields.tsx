import { type TodoVisibility } from '@/entities/todo/domain/todo.types'
import {
	SoftwareSelectField,
	type SoftwareSelectOption
} from '@/features/software-management/ui/SoftwareSelectField'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Icon } from '@/shared/ui/icon/Icon'

interface TodoAssignmentFieldsProps {
	visibility: TodoVisibility
	unidadId: string
	assignedTo: string
	isAdmin: boolean
	isResolvingUserUnidad: boolean
	userUnidadId: string | null
	canCreateTeam: boolean
	canAssign: boolean
	unidadOptions: SoftwareSelectOption[]
	userOptions: SoftwareSelectOption[]
	onUnidadChange: (value: string) => void
	onAssignedToChange: (value: string) => void
}

export function TodoAssignmentFields({
	visibility,
	unidadId,
	assignedTo,
	isAdmin,
	isResolvingUserUnidad,
	userUnidadId,
	canCreateTeam,
	canAssign,
	unidadOptions,
	userOptions,
	onUnidadChange,
	onAssignedToChange
}: TodoAssignmentFieldsProps) {
	const isPrivate = visibility === 'privada'

	return (
		<>
			{!isAdmin && !isResolvingUserUnidad && !userUnidadId && canCreateTeam && (
				<Alert variant="warning">
					<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h4">Sin unidad organizacional asignada</AlertTitle>
					<AlertDescription>
						Tu usuario no posee una unidad asociada. La visibilidad «Equipo (Cola)»
						permanece deshabilitada y solo puedes asignar tareas a tu propio usuario.
					</AlertDescription>
				</Alert>
			)}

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
							visibility === 'equipo' ? 'Unidad de equipo *' : 'Unidad (opcional)'
						}
						placeholder="Selecciona una unidad..."
						value={unidadId}
						allLabel={visibility === 'equipo' ? undefined : 'Sin unidad'}
						disabled={unidadOptions.length === 0}
						options={unidadOptions}
						onValueChange={onUnidadChange}
					/>

					<SoftwareSelectField
						inModal
						id="todo-form-assignee"
						label={
							visibility === 'asignada'
								? 'Responsable asignado *'
								: 'Responsable (opcional en cola)'
						}
						placeholder="Selecciona un responsable..."
						value={assignedTo}
						allLabel={
							visibility === 'asignada' ? undefined : 'Sin responsable (en cola)'
						}
						disabled={!canAssign && visibility === 'equipo'}
						options={userOptions}
						onValueChange={onAssignedToChange}
					/>
				</div>
			)}
		</>
	)
}
