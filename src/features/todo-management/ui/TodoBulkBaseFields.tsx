import {
	MAX_TODO_BULK_ITEMS,
	type BulkTodoFormValues,
	type TodoPriority
} from '@/entities/todo/domain/todo.types'
import {
	SoftwareSelectField,
	type SoftwareSelectOption
} from '@/features/software-management/ui/SoftwareSelectField'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'

interface TodoBulkBaseFieldsProps {
	formValues: BulkTodoFormValues
	effectiveVisibility: 'equipo' | 'asignada'
	effectiveUnidadId: string
	visibilityOptions: SoftwareSelectOption[]
	priorityOptions: SoftwareSelectOption[]
	unidadOptions: SoftwareSelectOption[]
	userOptions: SoftwareSelectOption[]
	showMissingUnitWarning: boolean
	hasExcludedPreselected: boolean
	hasTruncatedPreselected: boolean
	onModeChange: (mode: 'json' | 'excel') => void
	onBatchNameChange: (value: string) => void
	onBatchDescriptionChange: (value: string) => void
	onVisibilityChange: (value: 'equipo' | 'asignada') => void
	onPriorityChange: (value: TodoPriority) => void
	onDueDateChange: (value: string) => void
	onUnidadChange: (value: string) => void
	onAssignedToChange: (value: string) => void
}

export function TodoBulkBaseFields({
	formValues,
	effectiveVisibility,
	effectiveUnidadId,
	visibilityOptions,
	priorityOptions,
	unidadOptions,
	userOptions,
	showMissingUnitWarning,
	hasExcludedPreselected,
	hasTruncatedPreselected,
	onModeChange,
	onBatchNameChange,
	onBatchDescriptionChange,
	onVisibilityChange,
	onPriorityChange,
	onDueDateChange,
	onUnidadChange,
	onAssignedToChange
}: TodoBulkBaseFieldsProps) {
	return (
		<>
			<div className="flex flex-wrap gap-2">
				<Button
					type="button"
					color={formValues.mode === 'json' ? 'primary' : 'blanco'}
					size="content"
					buttonSize="small"
					text="Por equipos seleccionados"
					onClick={() => onModeChange('json')}
				/>
				<Button
					type="button"
					color={formValues.mode === 'excel' ? 'primary' : 'blanco'}
					size="content"
					buttonSize="small"
					text="Importar desde Excel (.xlsx)"
					onClick={() => onModeChange('excel')}
				/>
			</div>

			<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
				<CompactInput
					id="todo-bulk-batch-name"
					label="Nombre del lote"
					required
					placeholder="Ej. Mantenimiento preventivo Q1 Agencias"
					value={formValues.batchName}
					onChange={onBatchNameChange}
				/>

				<CompactInput
					id="todo-bulk-batch-desc"
					label="Descripción del lote"
					placeholder="Alcance u objetivo operativo del lote..."
					value={formValues.batchDescription}
					onChange={onBatchDescriptionChange}
				/>
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
				<SoftwareSelectField
					inModal
					id="todo-bulk-visibility"
					label="Visibilidad"
					value={effectiveVisibility}
					options={visibilityOptions}
					onValueChange={value => onVisibilityChange(value as 'equipo' | 'asignada')}
				/>

				<SoftwareSelectField
					inModal
					id="todo-bulk-priority"
					label="Prioridad"
					value={formValues.priority}
					options={priorityOptions}
					onValueChange={value => onPriorityChange(value as TodoPriority)}
				/>

				<CompactInput
					id="todo-bulk-due-date"
					type="date"
					label="Fecha límite"
					value={formValues.dueDate}
					onChange={onDueDateChange}
				/>
			</div>

			{showMissingUnitWarning && (
				<Alert variant="warning">
					<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h4">Sin unidad organizacional asignada</AlertTitle>
					<AlertDescription>
						Tu usuario no tiene una unidad asignada. La visibilidad «Equipo (Cola)» está
						deshabilitada; solo puedes crear lotes con visibilidad «Asignada» hacia tu
						propio usuario.
					</AlertDescription>
				</Alert>
			)}

			{(hasExcludedPreselected || hasTruncatedPreselected) && (
				<Alert variant="info">
					<Icon name="info" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h4">Selección ajustada automáticamente</AlertTitle>
					<AlertDescription>
						{hasExcludedPreselected &&
							'Se omitieron equipos cuya categoría no pertenece a tu política ABAC. '}
						{hasTruncatedPreselected &&
							`Se limitó la selección inicial al máximo permitido de ${MAX_TODO_BULK_ITEMS} equipos por lote.`}
					</AlertDescription>
				</Alert>
			)}

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<SoftwareSelectField
					inModal
					id="todo-bulk-unidad"
					label={
						effectiveVisibility === 'equipo'
							? 'Unidad de equipo *'
							: 'Unidad (opcional)'
					}
					placeholder="Selecciona una unidad..."
					value={effectiveUnidadId}
					allLabel={effectiveVisibility === 'equipo' ? undefined : 'Sin unidad'}
					disabled={unidadOptions.length === 0}
					options={unidadOptions}
					onValueChange={onUnidadChange}
				/>

				{effectiveVisibility === 'asignada' && (
					<SoftwareSelectField
						inModal
						id="todo-bulk-assignee"
						label="Responsable asignado *"
						placeholder="Selecciona un responsable..."
						value={formValues.assignedTo}
						options={userOptions}
						onValueChange={onAssignedToChange}
					/>
				)}
			</div>
		</>
	)
}
