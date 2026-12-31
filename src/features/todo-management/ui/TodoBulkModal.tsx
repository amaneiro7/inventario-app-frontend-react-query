import { MAX_TODO_BULK_ITEMS } from '@/entities/todo/domain/todo.types'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { CompactTextarea } from '@/shared/ui/Input/CompactField'
import { useTodoBulkModal } from '../model/useTodoBulkModal'
import { TodoBulkBaseFields } from './TodoBulkBaseFields'
import { TodoBulkExcelSection } from './TodoBulkExcelSection'
import { TodoBulkJsonSection } from './TodoBulkJsonSection'

export interface PreselectedBulkDevice {
	id: string
	label: string
	categoryId?: string
}

interface TodoBulkModalProps {
	open: boolean
	canCreateTeam: boolean
	canAssign: boolean
	preselectedDevices?: PreselectedBulkDevice[]
	onClose: () => void
}

export function TodoBulkModal({
	open,
	canCreateTeam,
	canAssign,
	preselectedDevices = [],
	onClose
}: TodoBulkModalProps) {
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
		effectiveVisibility,
		effectiveUnidadId,
		hasExcludedPreselected,
		hasTruncatedPreselected,
		isAtDeviceLimit,
		selectedDeviceLabels,
		deviceSearch,
		setDeviceSearch,
		isSearchingDevices,
		searchedDevices,
		formError,
		formErrorTitle,
		isSubmitting,
		toggleDeviceSelection,
		appendPlaceholder,
		handleSubmit
	} = useTodoBulkModal({
		open,
		canCreateTeam,
		canAssign,
		preselectedDevices,
		onClose
	})

	return (
		<SoftwareModalFrame
			dialogRef={dialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			title="Crear lote masivo de tareas"
			subtitle={`Genera hasta ${MAX_TODO_BULK_ITEMS} tareas por lote a partir de equipos seleccionados o cargando un archivo Excel.`}
			formError={formError}
			formErrorTitle={formErrorTitle}
			isSubmitting={isSubmitting}
			submitText="Generar lote"
			onSubmit={handleSubmit}
			onClose={onClose}
			size="xl"
		>
			<TodoBulkBaseFields
				formValues={formValues}
				effectiveVisibility={effectiveVisibility}
				effectiveUnidadId={effectiveUnidadId}
				visibilityOptions={visibilityOptions}
				priorityOptions={priorityOptions}
				unidadOptions={unidadOptions}
				userOptions={userOptions}
				showMissingUnitWarning={!isAdmin && !isResolvingUserUnidad && !userUnidadId}
				hasExcludedPreselected={hasExcludedPreselected}
				hasTruncatedPreselected={hasTruncatedPreselected}
				onModeChange={mode => setFormValues(prev => ({ ...prev, mode }))}
				onBatchNameChange={batchName => setFormValues(prev => ({ ...prev, batchName }))}
				onBatchDescriptionChange={batchDescription =>
					setFormValues(prev => ({ ...prev, batchDescription }))
				}
				onVisibilityChange={visibility => setFormValues(prev => ({ ...prev, visibility }))}
				onPriorityChange={priority => setFormValues(prev => ({ ...prev, priority }))}
				onDueDateChange={dueDate => setFormValues(prev => ({ ...prev, dueDate }))}
				onUnidadChange={unidadId => setFormValues(prev => ({ ...prev, unidadId }))}
				onAssignedToChange={assignedTo => setFormValues(prev => ({ ...prev, assignedTo }))}
			/>

			{formValues.mode === 'json' ? (
				<TodoBulkJsonSection
					formValues={formValues}
					allowedCategoryIds={allowedCategoryIds}
					isAtDeviceLimit={isAtDeviceLimit}
					selectedDeviceLabels={selectedDeviceLabels}
					deviceSearch={deviceSearch}
					isSearchingDevices={isSearchingDevices}
					searchedDevices={searchedDevices}
					onTitleTemplateChange={value =>
						setFormValues(prev => ({ ...prev, titleTemplate: value }))
					}
					onDescriptionTemplateChange={value =>
						setFormValues(prev => ({ ...prev, descriptionTemplate: value }))
					}
					onAppendPlaceholder={appendPlaceholder}
					onClearDevices={() => setFormValues(prev => ({ ...prev, deviceIds: [] }))}
					onToggleDevice={toggleDeviceSelection}
					onDeviceSearchChange={setDeviceSearch}
				/>
			) : (
				<TodoBulkExcelSection
					onFileChange={file => setFormValues(prev => ({ ...prev, file }))}
				/>
			)}

			<CompactTextarea
				id="todo-bulk-checklist"
				label="Checklist compartido para cada tarea (opcional, un paso por línea)"
				rows={2}
				placeholder={'Revisar inventario\nConfirmar cierre'}
				value={formValues.checklistItemsText}
				onChange={value => setFormValues(prev => ({ ...prev, checklistItemsText: value }))}
			/>
		</SoftwareModalFrame>
	)
}
