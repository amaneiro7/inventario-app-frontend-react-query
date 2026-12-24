import { useMemo, useRef, useState } from 'react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { RoleOptions } from '@/entities/role/domain/entity/RoleOptions'
import { BadRequestError } from '@/entities/shared/domain/errors/BadRequestError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import {
	buildBulkExcelFormData,
	buildBulkJsonPayload,
	BULK_TEMPLATE_PLACEHOLDERS,
	MAX_TODO_BULK_ITEMS,
	TODO_PRIORITIES,
	TODO_PRIORITY_LABELS,
	type BulkTodoFormValues,
	type TodoPriority,
	validateBulkTodoForm
} from '@/entities/todo/domain/todo.types'
import {
	canUseTeamTodoVisibility,
	collectUnidadSubtreeIds,
	filterDevicesByAllowedCategories,
	filterUnidadesForTodoScope,
	filterUsersForTodoScope
} from '@/entities/todo/domain/todoScope'
import { useCreateTodoBulkMutation } from '@/entities/todo/infra/useTodoQueries'
import { useGetAllUser } from '@/entities/user/infra/hooks/useGetAlUser'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { isCategoryAllowed } from '@/features/auth/lib/allowedCategories'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import {
	SoftwareSelectField,
	type SoftwareSelectOption
} from '@/features/software-management/ui/SoftwareSelectField'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'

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
	const user = useAuthStore(state => state.user)
	const { allowedCategoryIds } = usePermissionCheck()
	const isAdmin = user?.roleId === RoleOptions.ADMIN

	const allowedPreselectedDevices = useMemo(
		() =>
			preselectedDevices.filter(
				item =>
					!item.categoryId || isCategoryAllowed(item.categoryId, allowedCategoryIds)
			),
		[preselectedDevices, allowedCategoryIds]
	)

	const hasExcludedPreselected =
		allowedPreselectedDevices.length < preselectedDevices.length
	const hasTruncatedPreselected =
		allowedPreselectedDevices.length > MAX_TODO_BULK_ITEMS

	const [formValues, setFormValues] = useState<BulkTodoFormValues>(() => {
		const hasSyncUnit = isAdmin || Boolean(user?.employee?.unidadId)
		return {
			...INITIAL_BULK_FORM,
			visibility: canCreateTeam && hasSyncUnit ? 'equipo' : canAssign ? 'asignada' : 'equipo',
			unidadId: !isAdmin && user?.employee?.unidadId ? user.employee.unidadId : '',
			deviceIds: allowedPreselectedDevices
				.slice(0, MAX_TODO_BULK_ITEMS)
				.map(d => d.id)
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

	const unidadesQuery = useGetAllUnidad({
		pageNumber: 1,
		pageSize: 500,
		orderBy: 'name',
		orderType: OrderTypes.ASC
	})
	const usersQuery = useGetAllUser({})
	const devicesQuery = useGetAllDevicesInputSearch(
		{
			serial: debouncedDeviceSearch || undefined,
			pageSize: 15
		},
		{ enabled: open && formValues.mode === 'json' }
	)

	const bulkMutation = useCreateTodoBulkMutation()

	const allUnidades = useMemo(() => unidadesQuery.data?.data ?? [], [unidadesQuery.data?.data])
	const allUsers = useMemo(() => usersQuery.data?.data ?? [], [usersQuery.data?.data])
	const currentUserFromList = useMemo(
		() => allUsers.find(candidate => candidate.id === user?.id),
		[allUsers, user?.id]
	)
	const userUnidadId =
		user?.employee?.unidadId ?? currentUserFromList?.employee?.unidadId ?? null
	const isResolvingUserUnidad = !isAdmin && !user?.employee?.unidadId && usersQuery.isLoading
	const canUseTeamVisibility =
		isResolvingUserUnidad || canUseTeamTodoVisibility({ isAdmin, userUnidadId })

	const allowedUnidadIds = useMemo(
		() => collectUnidadSubtreeIds(allUnidades, userUnidadId),
		[allUnidades, userUnidadId]
	)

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
			filterUnidadesForTodoScope(allUnidades, { isAdmin, userUnidadId }).map(u => ({
				value: u.id,
				label: u.name
			})),
		[allUnidades, isAdmin, userUnidadId]
	)

	const userOptions = useMemo(
		() =>
			filterUsersForTodoScope(allUsers, {
				isAdmin,
				currentUserId: user?.id,
				allowedUnidadIds
			}).map(u => ({
				value: u.id,
				label: u.employee
					? `${[u.employee.name, u.employee.lastName].filter(Boolean).join(' ')} (@${u.userName})`
					: u.userName
			})),
		[allUsers, isAdmin, user?.id, allowedUnidadIds]
	)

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
			<div className="flex flex-wrap gap-2">
				<Button
					type="button"
					color={formValues.mode === 'json' ? 'primary' : 'blanco'}
					size="content"
					buttonSize="small"
					text="Por equipos seleccionados"
					onClick={() => setFormValues(prev => ({ ...prev, mode: 'json' }))}
				/>
				<Button
					type="button"
					color={formValues.mode === 'excel' ? 'primary' : 'blanco'}
					size="content"
					buttonSize="small"
					text="Importar desde Excel (.xlsx)"
					onClick={() => setFormValues(prev => ({ ...prev, mode: 'excel' }))}
				/>
			</div>

			<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
				<CompactInput
					id="todo-bulk-batch-name"
					label="Nombre del lote"
					required
					placeholder="Ej. Mantenimiento preventivo Q1 Agencias"
					value={formValues.batchName}
					onChange={value => setFormValues(prev => ({ ...prev, batchName: value }))}
				/>

				<CompactInput
					id="todo-bulk-batch-desc"
					label="Descripción del lote"
					placeholder="Alcance u objetivo operativo del lote..."
					value={formValues.batchDescription}
					onChange={value =>
						setFormValues(prev => ({ ...prev, batchDescription: value }))
					}
				/>
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
				<SoftwareSelectField
					inModal
					id="todo-bulk-visibility"
					label="Visibilidad"
					value={effectiveVisibility}
					options={visibilityOptions}
					onValueChange={value =>
						setFormValues(prev => ({
							...prev,
							visibility: value as 'equipo' | 'asignada'
						}))
					}
				/>

				<SoftwareSelectField
					inModal
					id="todo-bulk-priority"
					label="Prioridad"
					value={formValues.priority}
					options={priorityOptions}
					onValueChange={value =>
						setFormValues(prev => ({ ...prev, priority: value as TodoPriority }))
					}
				/>

				<CompactInput
					id="todo-bulk-due-date"
					type="date"
					label="Fecha límite"
					value={formValues.dueDate}
					onChange={value => setFormValues(prev => ({ ...prev, dueDate: value }))}
				/>
			</div>

			{!isAdmin && !isResolvingUserUnidad && !userUnidadId && (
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
					onValueChange={value => setFormValues(prev => ({ ...prev, unidadId: value }))}
				/>

				{effectiveVisibility === 'asignada' && (
					<SoftwareSelectField
						inModal
						id="todo-bulk-assignee"
						label="Responsable asignado *"
						placeholder="Selecciona un responsable..."
						value={formValues.assignedTo}
						options={userOptions}
						onValueChange={value =>
							setFormValues(prev => ({ ...prev, assignedTo: value }))
						}
					/>
				)}
			</div>

			{formValues.mode === 'json' ? (
				<div className="space-y-3">
					<div className="border-border/70 space-y-2 rounded-xl border p-3">
						<CompactInput
							id="todo-bulk-title-template"
							label="Plantilla de título"
							required
							placeholder="Ej. Mantenimiento {{computerName}} ({{serial}})"
							value={formValues.titleTemplate}
							onChange={value =>
								setFormValues(prev => ({ ...prev, titleTemplate: value }))
							}
						/>
						<div className="flex flex-wrap items-center gap-1.5">
							<span className="text-muted-foreground text-[11px]">
								Insertar placeholder:
							</span>
							{BULK_TEMPLATE_PLACEHOLDERS.map(token => (
								<button
									key={token}
									type="button"
									onClick={() => appendPlaceholder(token)}
									className="border-border bg-muted/40 hover:bg-muted rounded border px-1.5 py-0.5 font-mono text-[11px]"
								>
									{token}
								</button>
							))}
						</div>
						<CompactTextarea
							id="todo-bulk-desc-template"
							label="Plantilla de descripción (opcional)"
							rows={2}
							placeholder="Ej. Equipo activo {{activo}} ubicado en {{locationName}}."
							value={formValues.descriptionTemplate}
							onChange={value =>
								setFormValues(prev => ({ ...prev, descriptionTemplate: value }))
							}
						/>
					</div>

					<div className="border-border/70 space-y-2 rounded-xl border p-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<p className="text-foreground text-xs font-semibold">
								Equipos seleccionados ({formValues.deviceIds.length} /{' '}
								{MAX_TODO_BULK_ITEMS})
							</p>
							{formValues.deviceIds.length > 0 && (
								<Button
									type="button"
									color="gray"
									size="content"
									buttonSize="small"
									text="Limpiar selección"
									onClick={() =>
										setFormValues(prev => ({ ...prev, deviceIds: [] }))
									}
								/>
							)}
						</div>
						{isAtDeviceLimit && (
							<p className="text-amber-700 dark:text-amber-400 text-[11px] font-medium">
								Has alcanzado el límite máximo de {MAX_TODO_BULK_ITEMS} equipos por
								lote.
							</p>
						)}
						{allowedCategoryIds !== null && (
							<p className="text-muted-foreground text-[11px]">
								Solo se listan equipos cuyas categorías están autorizadas por tu
								política ABAC (pueden pertenecer a cualquier área o agencia).
							</p>
						)}

						{formValues.deviceIds.length > 0 && (
							<div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
								{formValues.deviceIds.map(id => (
									<Badge key={id} variant="info-soft" size="sm" className="gap-1">
										<span>{selectedDeviceLabels.get(id) ?? id}</span>
										<button
											type="button"
											aria-label={`Quitar equipo ${selectedDeviceLabels.get(id) ?? id}`}
											onClick={() =>
												toggleDeviceSelection(
													id,
													selectedDeviceLabels.get(id) ?? id
												)
											}
											className="ml-1 font-bold hover:opacity-75"
										>
											×
										</button>
									</Badge>
								))}
							</div>
						)}

						<CompactInput
							id="todo-bulk-device-search"
							type="search"
							label="Buscar equipos por serial"
							placeholder="Escribe al menos 2 caracteres del serial..."
							value={deviceSearch}
							onChange={setDeviceSearch}
						/>

						<div className="max-h-36 space-y-1 overflow-y-auto rounded-lg border p-2">
							{devicesQuery.isLoading ? (
								<p className="text-muted-foreground text-xs">
									Buscando equipos...
								</p>
							) : searchedDevices.length === 0 ? (
								<p className="text-muted-foreground text-xs">
									No hay resultados de equipos para agregar.
								</p>
							) : (
								searchedDevices.map(dev => {
									const isChecked = formValues.deviceIds.includes(dev.id)
									const label = [
										dev.computer?.computerName || dev.serial || dev.id,
										dev.serial && dev.computer?.computerName
											? `(${dev.serial})`
											: undefined
									]
										.filter(Boolean)
										.join(' ')
									const isDisabledCheckbox = isAtDeviceLimit && !isChecked
									return (
										<label
											key={dev.id}
											className={`flex items-center gap-2 rounded px-1.5 py-1 text-xs ${
												isDisabledCheckbox
													? 'cursor-not-allowed opacity-50'
													: 'hover:bg-muted/40 cursor-pointer'
											}`}
										>
											<input
												type="checkbox"
												checked={isChecked}
												disabled={isDisabledCheckbox}
												onChange={() =>
													toggleDeviceSelection(dev.id, label)
												}
												className="accent-azul h-3.5 w-3.5 rounded"
											/>
											<span className="font-mono">{label}</span>
											{dev.location?.name && (
												<span className="text-muted-foreground truncate">
													· {dev.location.name}
												</span>
											)}
										</label>
									)
								})
							)}
						</div>
					</div>
				</div>
			) : (
				<div className="border-border/70 bg-muted/20 space-y-2 rounded-xl border p-3">
					<label
						htmlFor="todo-bulk-excel-file"
						className="text-foreground block text-xs font-semibold"
					>
						Archivo Excel (.xlsx) *
					</label>
					<input
						id="todo-bulk-excel-file"
						type="file"
						accept=".xlsx,.xls"
						onChange={event => {
							const file = event.target.files?.[0] ?? null
							setFormValues(prev => ({ ...prev, file }))
						}}
						className="text-foreground file:bg-azul block w-full text-xs file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
					/>
					<div className="text-muted-foreground space-y-1 text-[11px]">
						<p>
							Columnas soportadas: <code>titulo</code> / <code>title</code> /{' '}
							<code>tarea</code> (obligatoria), <code>descripcion</code>,{' '}
							<code>serial</code>, <code>activo</code>, <code>computerName</code>,{' '}
							<code>prioridad</code>, <code>fechaLimite</code> y{' '}
							<code>responsable</code>.
						</p>
						<p>
							<strong>Límite y restricciones:</strong> máximo{' '}
							<strong>{MAX_TODO_BULK_ITEMS} filas (tareas)</strong> por archivo{' '}
							<code>.xlsx</code>. La columna <code>responsable</code> solo acepta
							usuarios de tu misma estructura de unidad (o auto-asignación), y los
							equipos referenciados deben pertenecer a categorías permitidas por tu
							política ABAC (de lo contrario el servidor responderá 403/400).
						</p>
					</div>
				</div>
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
