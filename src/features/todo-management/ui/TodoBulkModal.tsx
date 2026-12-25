import { useMemo, useRef, useState } from 'react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { BadRequestError } from '@/entities/shared/domain/errors/BadRequestError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import {
	buildBulkExcelFormData,
	buildBulkJsonPayload,
	MAX_TODO_BULK_ITEMS,
	type BulkTodoFormValues,
	validateBulkTodoForm
} from '@/entities/todo/domain/todo.types'
import { filterDevicesByAllowedCategories } from '@/entities/todo/domain/todoScope'
import { useCreateTodoBulkMutation } from '@/entities/todo/infra/useTodoQueries'
import { isCategoryAllowed } from '@/features/auth/lib/allowedCategories'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { type SoftwareSelectOption } from '@/features/software-management/ui/SoftwareSelectField'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { useTodoScopeOptions } from '../model/useTodoScopeOptions'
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

const INITIAL_BULK_FORM: BulkTodoFormValues = {
	mode: 'json',
	batchName: '',
	batchDescription: '',
	visibility: 'equipo',
	priority: 'MEDIUM',
	dueDate: '',
	unidadId: '',
	assignedTo: '',
	titleTemplate: 'Mantenimiento preventivo {{computerName}} ({{serial}})',
	descriptionTemplate: 'Equipo {{activo}} ubicado en {{locationName}}.',
	deviceIds: [],
	checklistItemsText: '',
	file: null
}

export function TodoBulkModal({
	open,
	canCreateTeam,
	canAssign,
	preselectedDevices = [],
	onClose
}: TodoBulkModalProps) {
	const dialogRef = useRef<ModalRef>(null)
	const {
		user,
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		canUseTeamVisibility,
		priorityOptions,
		unidadOptions,
		userOptions
	} = useTodoScopeOptions()

	const allowedPreselectedDevices = useMemo(
		() =>
			preselectedDevices.filter(
				item => !item.categoryId || isCategoryAllowed(item.categoryId, allowedCategoryIds)
			),
		[preselectedDevices, allowedCategoryIds]
	)

	const hasExcludedPreselected = allowedPreselectedDevices.length < preselectedDevices.length
	const hasTruncatedPreselected = allowedPreselectedDevices.length > MAX_TODO_BULK_ITEMS

	const [formValues, setFormValues] = useState<BulkTodoFormValues>(() => {
		const hasSyncUnit = isAdmin || Boolean(user?.employee?.unidadId)
		return {
			...INITIAL_BULK_FORM,
			visibility: canCreateTeam && hasSyncUnit ? 'equipo' : canAssign ? 'asignada' : 'equipo',
			unidadId: !isAdmin && user?.employee?.unidadId ? user.employee.unidadId : '',
			deviceIds: allowedPreselectedDevices.slice(0, MAX_TODO_BULK_ITEMS).map(d => d.id)
		}
	})
	const [formError, setFormError] = useState<string | null>(null)
	const [formErrorTitle, setFormErrorTitle] = useState<string>('Revisa los datos')
	const [deviceSearch, setDeviceSearch] = useState('')
	const [debouncedDeviceSearch] = useDebounce(deviceSearch, 250)
	const [selectedDeviceLabels, setSelectedDeviceLabels] = useState<Map<string, string>>(() => {
		const initialLabels = new Map<string, string>()
		for (const item of allowedPreselectedDevices.slice(0, MAX_TODO_BULK_ITEMS)) {
			initialLabels.set(item.id, item.label)
		}
		return initialLabels
	})

	const devicesQuery = useGetAllDevicesInputSearch(
		{
			serial: debouncedDeviceSearch || undefined,
			pageSize: 15
		},
		{ enabled: open && formValues.mode === 'json' }
	)

	const bulkMutation = useCreateTodoBulkMutation()

	const effectiveVisibility: 'equipo' | 'asignada' =
		!canUseTeamVisibility && formValues.visibility === 'equipo' && canAssign
			? 'asignada'
			: formValues.visibility

	const defaultScopedUnidadId = !isAdmin && userUnidadId ? userUnidadId : ''
	const effectiveUnidadId =
		formValues.unidadId || (effectiveVisibility === 'equipo' ? defaultScopedUnidadId : '')

	const visibilityOptions = useMemo(() => {
		const opts: SoftwareSelectOption[] = []
		if (canCreateTeam) {
			opts.push({
				value: 'equipo',
				label: 'Equipo (Cola)',
				disabled: !canUseTeamVisibility
			})
		}
		if (canAssign) opts.push({ value: 'asignada', label: 'Asignada' })
		if (opts.length === 0) {
			opts.push({
				value: 'equipo',
				label: 'Equipo (Cola)',
				disabled: !canUseTeamVisibility
			})
		}
		return opts
	}, [canCreateTeam, canAssign, canUseTeamVisibility])

	const isAtDeviceLimit = formValues.deviceIds.length >= MAX_TODO_BULK_ITEMS

	const toggleDeviceSelection = (id: string, label: string) => {
		const exists = formValues.deviceIds.includes(id)
		if (!exists && formValues.deviceIds.length >= MAX_TODO_BULK_ITEMS) {
			setFormErrorTitle(`Límite máximo alcanzado (${MAX_TODO_BULK_ITEMS})`)
			setFormError(
				`Solo puedes incluir un máximo de ${MAX_TODO_BULK_ITEMS} equipos por lote masivo.`
			)
			return
		}
		setFormError(null)
		setFormErrorTitle('Revisa los datos')
		setFormValues(prev => {
			const alreadySelected = prev.deviceIds.includes(id)
			return {
				...prev,
				deviceIds: alreadySelected
					? prev.deviceIds.filter(item => item !== id)
					: [...prev.deviceIds, id]
			}
		})
		setSelectedDeviceLabels(prev => {
			const next = new Map(prev)
			next.set(id, label)
			return next
		})
	}

	const appendPlaceholder = (placeholder: string) => {
		setFormValues(prev => ({
			...prev,
			titleTemplate: prev.titleTemplate
				? `${prev.titleTemplate} ${placeholder}`
				: placeholder
		}))
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const resolvedValues: BulkTodoFormValues = {
			...formValues,
			visibility: effectiveVisibility,
			unidadId: effectiveUnidadId
		}
		if (!canUseTeamVisibility && resolvedValues.visibility === 'equipo') {
			setFormErrorTitle('Acceso denegado por jerarquía de unidad')
			setFormError(
				'No tienes una unidad asignada. Solo usuarios con unidad o administradores pueden generar lotes con visibilidad de equipo.'
			)
			return
		}
		const validationError = validateBulkTodoForm(resolvedValues)
		if (validationError) {
			setFormErrorTitle('Revisa los datos')
			setFormError(validationError)
			return
		}
		setFormError(null)
		setFormErrorTitle('Revisa los datos')
		try {
			if (resolvedValues.mode === 'excel') {
				await bulkMutation.mutateAsync({
					mode: 'excel',
					formData: buildBulkExcelFormData(resolvedValues)
				})
			} else {
				await bulkMutation.mutateAsync({
					mode: 'json',
					payload: buildBulkJsonPayload(resolvedValues)
				})
			}
			onClose()
		} catch (err) {
			if (err instanceof ForbiddenError) {
				setFormErrorTitle(
					formValues.mode === 'excel'
						? 'Validación ABAC o de alcance rechazada en Excel (403)'
						: 'Acceso denegado o fuera de alcance (403)'
				)
			} else if (err instanceof BadRequestError) {
				setFormErrorTitle('Lote inválido o excede 300 tareas (400)')
			} else {
				setFormErrorTitle('No se pudo generar el lote')
			}
			setFormError(err instanceof Error ? err.message : 'No se pudo generar el lote.')
		}
	}

	const searchedDevices = useMemo(
		() => filterDevicesByAllowedCategories(devicesQuery.data?.data ?? [], allowedCategoryIds),
		[devicesQuery.data?.data, allowedCategoryIds]
	)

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
			isSubmitting={bulkMutation.isPending}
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
					isSearchingDevices={devicesQuery.isLoading}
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
