import { useMemo, useRef, useState } from 'react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import {
	buildBulkExcelFormData,
	buildBulkJsonPayload,
	BULK_TEMPLATE_PLACEHOLDERS,
	TODO_PRIORITIES,
	TODO_PRIORITY_LABELS,
	type BulkTodoFormValues,
	type TodoPriority,
	validateBulkTodoForm
} from '@/entities/todo/domain/todo.types'
import { useCreateTodoBulkMutation } from '@/entities/todo/infra/useTodoQueries'
import { useGetAllUser } from '@/entities/user/infra/hooks/useGetAlUser'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'

export interface PreselectedBulkDevice {
	id: string
	label: string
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
	const [formValues, setFormValues] = useState<BulkTodoFormValues>(() => ({
		...INITIAL_BULK_FORM,
		visibility: canCreateTeam ? 'equipo' : 'asignada',
		deviceIds: preselectedDevices.map(d => d.id)
	}))
	const [formError, setFormError] = useState<string | null>(null)
	const [deviceSearch, setDeviceSearch] = useState('')
	const [debouncedDeviceSearch] = useDebounce(deviceSearch, 250)
	const [selectedDeviceLabels, setSelectedDeviceLabels] = useState<Map<string, string>>(() => {
		const initialLabels = new Map<string, string>()
		for (const item of preselectedDevices) {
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

	const visibilityOptions = useMemo(() => {
		const opts: Array<{ value: 'equipo' | 'asignada'; label: string }> = []
		if (canCreateTeam) opts.push({ value: 'equipo', label: 'Equipo (Cola)' })
		if (canAssign) opts.push({ value: 'asignada', label: 'Asignada' })
		if (opts.length === 0) opts.push({ value: 'equipo', label: 'Equipo (Cola)' })
		return opts
	}, [canCreateTeam, canAssign])

	const priorityOptions = useMemo(
		() =>
			TODO_PRIORITIES.map(value => ({
				value,
				label: TODO_PRIORITY_LABELS[value]
			})),
		[]
	)

	const unidadOptions = useMemo(
		() => (unidadesQuery.data?.data ?? []).map(u => ({ value: u.id, label: u.name })),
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

	const toggleDeviceSelection = (id: string, label: string) => {
		setFormValues(prev => {
			const exists = prev.deviceIds.includes(id)
			return {
				...prev,
				deviceIds: exists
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
		const validationError = validateBulkTodoForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		try {
			if (formValues.mode === 'excel') {
				await bulkMutation.mutateAsync({
					mode: 'excel',
					formData: buildBulkExcelFormData(formValues)
				})
			} else {
				await bulkMutation.mutateAsync({
					mode: 'json',
					payload: buildBulkJsonPayload(formValues)
				})
			}
			onClose()
		} catch (err) {
			setFormError(err instanceof Error ? err.message : 'No se pudo generar el lote.')
		}
	}

	const searchedDevices = devicesQuery.data?.data ?? []

	return (
		<SoftwareModalFrame
			dialogRef={dialogRef}
			open={open}
			onOpenChange={nextOpen => {
				if (!nextOpen) onClose()
			}}
			title="Crear lote masivo de tareas"
			subtitle="Genera tareas automáticamente a partir de equipos seleccionados o cargando un archivo Excel."
			formError={formError}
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
					value={formValues.visibility}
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

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<SoftwareSelectField
					inModal
					id="todo-bulk-unidad"
					label={
						formValues.visibility === 'equipo'
							? 'Unidad de equipo *'
							: 'Unidad (opcional)'
					}
					placeholder="Selecciona una unidad..."
					value={formValues.unidadId}
					allLabel={formValues.visibility === 'equipo' ? undefined : 'Sin unidad'}
					options={unidadOptions}
					onValueChange={value => setFormValues(prev => ({ ...prev, unidadId: value }))}
				/>

				{formValues.visibility === 'asignada' && (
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
								Equipos seleccionados ({formValues.deviceIds.length})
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
									return (
										<label
											key={dev.id}
											className="hover:bg-muted/40 flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs"
										>
											<input
												type="checkbox"
												checked={isChecked}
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
					<p className="text-muted-foreground text-[11px]">
						Columnas soportadas: <code>titulo</code> / <code>title</code> /{' '}
						<code>tarea</code> (obligatoria), <code>descripcion</code>,{' '}
						<code>serial</code>, <code>activo</code>, <code>computerName</code>,{' '}
						<code>prioridad</code>, <code>fechaLimite</code> y <code>responsable</code>.
					</p>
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
