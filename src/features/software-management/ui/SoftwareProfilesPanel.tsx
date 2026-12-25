import { useMemo, useRef, useState } from 'react'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { useGetAllCategory } from '@/entities/category/infra/hook/useGetAllCategory'
import { useGetAllCargo } from '@/entities/employee/cargo/infra/hook/useGetAllCargo'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import {
	buildSoftwareProfilePayload,
	mapSoftwareProfileDtoToForm,
	type SoftwareProfileDto,
	type SoftwareProfileFormItem,
	type SoftwareProfileFormValues,
	validateSoftwareProfileForm
} from '@/entities/software/domain/softwareProfile.types'
import { softwareApi } from '@/entities/software/infra/softwareApi'
import {
	useApplySoftwareProfileMutation,
	useDeleteSoftwareProfileMutation,
	useSaveSoftwareProfileMutation,
	useSoftwareLicensesList,
	useSoftwareList,
	useSoftwareProfilesList
} from '@/entities/software/infra/useSoftwareQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button, { IconButton } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import Typography from '@/shared/ui/Typography'
import { SoftwareModalFrame } from './SoftwareModalFrame'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareProfilesPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canDelete: boolean
	canApply?: boolean
}

const EMPTY_ITEM: SoftwareProfileFormItem = {
	softwareId: '',
	defaultLicenseId: '',
	isRequired: true,
	notes: ''
}

const INITIAL_PROFILE_FORM: SoftwareProfileFormValues = {
	name: '',
	description: '',
	isBaseDefault: false,
	isActive: true,
	cargoIds: [],
	categoryIds: [],
	items: [{ ...EMPTY_ITEM }],
	version: 0
}

export function SoftwareProfilesPanel({
	canCreate,
	canUpdate,
	canDelete,
	canApply = false
}: SoftwareProfilesPanelProps) {
	const { isCategoryAllowed } = usePermissionCheck()
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 300)
	const [scopeFilter, setScopeFilter] = useState<'' | 'base' | 'custom'>('')
	const [statusFilter, setStatusFilter] = useState<'' | 'active' | 'inactive'>('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [formValues, setFormValues] = useState<SoftwareProfileFormValues>(INITIAL_PROFILE_FORM)
	const [formError, setFormError] = useState<string | null>(null)
	const [hasConflict, setHasConflict] = useState(false)
	const [isReloadingConflict, setIsReloadingConflict] = useState(false)
	const [pendingDelete, setPendingDelete] = useState<SoftwareProfileDto | null>(null)
	const [applyTarget, setApplyTarget] = useState<SoftwareProfileDto | null>(null)
	const [applyDeviceId, setApplyDeviceId] = useState('')
	const [applyOnlyRequired, setApplyOnlyRequired] = useState(false)
	const [applyError, setApplyError] = useState<string | null>(null)

	const formDialogRef = useRef<ModalRef>(null)
	const deleteDialogRef = useRef<ModalRef>(null)
	const applyDialogRef = useRef<ModalRef>(null)

	const queryParams = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			isBaseDefault:
				scopeFilter === 'base' ? true : scopeFilter === 'custom' ? false : undefined,
			isActive:
				statusFilter === 'active' ? true : statusFilter === 'inactive' ? false : undefined
		}),
		[pageNumber, pageSize, debouncedSearch, scopeFilter, statusFilter]
	)

	const { data, isLoading, isError, refetch } = useSoftwareProfilesList(queryParams)
	const softwareCatalog = useSoftwareList({ pageSize: 200 }, isFormOpen)
	const licensesCatalog = useSoftwareLicensesList({ pageSize: 200, status: 'ACTIVE' }, isFormOpen)
	const cargosCatalog = useGetAllCargo({ pageSize: 500 })
	const categoriesCatalog = useGetAllCategory({ pageSize: 500 })

	const saveMutation = useSaveSoftwareProfileMutation()
	const deleteMutation = useDeleteSoftwareProfileMutation()
	const applyMutation = useApplySoftwareProfileMutation()

	const softwareOptions = useMemo(
		() =>
			(softwareCatalog.data?.data ?? []).map(sw => ({
				value: sw.id,
				label: `${sw.name} (${sw.publisher})`
			})),
		[softwareCatalog.data?.data]
	)

	const licensesBySoftware = useMemo(() => {
		const map = new Map<string, Array<{ value: string; label: string }>>()
		for (const lic of licensesCatalog.data?.data ?? []) {
			const list = map.get(lic.softwareId) ?? []
			list.push({
				value: lic.id,
				label: lic.contractCode || lic.id
			})
			map.set(lic.softwareId, list)
		}
		return map
	}, [licensesCatalog.data?.data])

	const cargosList = useMemo(() => cargosCatalog.data?.data ?? [], [cargosCatalog.data?.data])
	const categoriesList = useMemo(
		() =>
			(categoriesCatalog.data?.data ?? []).filter(category =>
				isCategoryAllowed(category.id)
			),
		[categoriesCatalog.data?.data, isCategoryAllowed]
	)

	const openCreateModal = () => {
		setFormValues({
			...INITIAL_PROFILE_FORM,
			items: [{ ...EMPTY_ITEM }]
		})
		setFormError(null)
		setHasConflict(false)
		setIsFormOpen(true)
	}

	const openEditModal = (profile: SoftwareProfileDto) => {
		const mapped = mapSoftwareProfileDtoToForm(profile)
		if (mapped.items.length === 0) {
			mapped.items = [{ ...EMPTY_ITEM }]
		}
		setFormValues(mapped)
		setFormError(null)
		setHasConflict(false)
		setIsFormOpen(true)
	}

	const closeFormModal = () => {
		setIsFormOpen(false)
		setFormError(null)
		setHasConflict(false)
	}

	const handleReloadAfterConflict = async () => {
		if (!formValues.id) return
		setIsReloadingConflict(true)
		try {
			const fresh = await softwareApi.getProfileById(formValues.id)
			const mapped = mapSoftwareProfileDtoToForm(fresh)
			if (mapped.items.length === 0) {
				mapped.items = [{ ...EMPTY_ITEM }]
			}
			setFormValues(mapped)
			setFormError(null)
			setHasConflict(false)
			void refetch()
		} catch (err) {
			setFormError(
				err instanceof Error
					? err.message
					: 'No se pudo recargar la versión más reciente del perfil.'
			)
		} finally {
			setIsReloadingConflict(false)
		}
	}

	const handleToggleSelection = (field: 'cargoIds' | 'categoryIds', id: string) => {
		setFormValues(prev => {
			const current = new Set(prev[field])
			if (current.has(id)) {
				current.delete(id)
			} else {
				current.add(id)
			}
			return { ...prev, [field]: Array.from(current) }
		})
	}

	const handleItemChange = (
		index: number,
		patch: Partial<SoftwareProfileFormItem>
	) => {
		setFormValues(prev => ({
			...prev,
			items: prev.items.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
		}))
	}

	const handleAddItem = () => {
		setFormValues(prev => ({
			...prev,
			items: [...prev.items, { ...EMPTY_ITEM }]
		}))
	}

	const handleRemoveItem = (index: number) => {
		setFormValues(prev => {
			const next = prev.items.filter((_, idx) => idx !== index)
			return { ...prev, items: next.length > 0 ? next : [{ ...EMPTY_ITEM }] }
		})
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateSoftwareProfileForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		setHasConflict(false)
		const isEdit = Boolean(formValues.id)
		const payload = buildSoftwareProfilePayload(formValues, isEdit)
		try {
			await saveMutation.mutateAsync({ id: formValues.id, payload })
			closeFormModal()
		} catch (err) {
			if (err instanceof ConflictError) {
				setHasConflict(true)
			}
			setFormError(err instanceof Error ? err.message : 'No se pudo guardar el perfil.')
		}
	}

	const handleConfirmDelete = async () => {
		if (!pendingDelete) return
		try {
			await deleteMutation.mutateAsync(pendingDelete.id)
			setPendingDelete(null)
		} catch {
			// Notificado por la mutación
		}
	}

	const openApplyModal = (profile: SoftwareProfileDto) => {
		setApplyTarget(profile)
		setApplyDeviceId('')
		setApplyOnlyRequired(false)
		setApplyError(null)
	}

	const closeApplyModal = () => {
		setApplyTarget(null)
		setApplyDeviceId('')
		setApplyOnlyRequired(false)
		setApplyError(null)
	}

	const handleApplySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!applyTarget) return
		if (!applyDeviceId) {
			setApplyError('Selecciona un equipo destino para aplicar el perfil.')
			return
		}
		setApplyError(null)
		try {
			await applyMutation.mutateAsync({
				deviceId: applyDeviceId,
				payload: {
					profileIds: [applyTarget.id],
					onlyRequired: applyOnlyRequired
				}
			})
			closeApplyModal()
		} catch (err) {
			setApplyError(
				err instanceof Error ? err.message : 'No se pudo aplicar el perfil al equipo.'
			)
		}
	}

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 1
	const showActionsColumn = canApply || canUpdate || canDelete

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="gap-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<Typography variant="h4">Perfiles y Paquetes Estándar</Typography>
						<Typography variant="p" option="small" className="text-muted-foreground">
							Agrupa software base o por cargo/categoría para aplicarlo con un clic en
							equipos.
						</Typography>
					</div>
					{canCreate && (
						<Button
							type="button"
							color="primary"
							size="content"
							buttonSize="medium"
							text="Nuevo perfil"
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
							onClick={openCreateModal}
						/>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
					<CompactInput
						id="software-profile-search"
						type="search"
						label="Buscar perfil"
						placeholder="Ej. Estándar Base, Cajero..."
						value={search}
						onChange={value => {
							setSearch(value)
							setPageNumber(1)
						}}
					/>

					<SoftwareSelectField
						id="software-profile-scope-filter"
						label="Alcance"
						value={scopeFilter}
						allLabel="Todos"
						options={[
							{ value: 'base', label: 'Estándar Base' },
							{ value: 'custom', label: 'Específicos por cargo/categoría' }
						]}
						onValueChange={value => {
							setScopeFilter(value as '' | 'base' | 'custom')
							setPageNumber(1)
						}}
					/>

					<SoftwareSelectField
						id="software-profile-status-filter"
						label="Estado"
						value={statusFilter}
						allLabel="Todos"
						options={[
							{ value: 'active', label: 'Activos' },
							{ value: 'inactive', label: 'Inactivos' }
						]}
						onValueChange={value => {
							setStatusFilter(value as '' | 'active' | 'inactive')
							setPageNumber(1)
						}}
					/>
				</div>
			</DetailsBoxWrapper>

			{isError && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">Error al cargar perfiles estándar</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>No se pudieron obtener los paquetes de software.</span>
						<Button
							type="button"
							color="blancoRed"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={() => {
								void refetch()
							}}
						/>
					</AlertDescription>
				</Alert>
			)}

			<TablePageWrapper>
				<div className="border-border/70 bg-card w-full overflow-x-auto rounded-xl border shadow-xs">
					<Table className="w-full">
						<TableHeader>
							<TableRow>
								<TableHead size="xLarge">Perfil / Alcance</TableHead>
								<TableHead size="large">Cargos asociados</TableHead>
								<TableHead size="large">Categorías asociadas</TableHead>
								<TableHead size="medium">Programas</TableHead>
								<TableHead size="xSmall">Estado</TableHead>
								{showActionsColumn && (
									<TableHead size="small" stickyRight className="text-right">
										Acciones
									</TableHead>
								)}
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({ length: 5 }).map((_, index) => (
									<TableRow key={`profile-skeleton-${index}`}>
										<TableCell size="auto" colSpan={showActionsColumn ? 6 : 5}>
											<div className="bg-muted h-4 w-full animate-pulse rounded" />
										</TableCell>
									</TableRow>
								))
							) : isError ? (
								<TableCellError />
							) : rows.length === 0 ? (
								<TableCellEmpty />
							) : (
								rows.map(profile => {
									const requiredCount = profile.items.filter(i => i.isRequired).length
									return (
										<TableRow key={profile.id}>
											<TableCell size="xLarge" className="whitespace-normal py-1.5">
												<div className="flex flex-wrap items-center gap-1.5">
													<span className="font-semibold">
														{profile.name}
													</span>
													{profile.isBaseDefault && (
														<Badge variant="info-soft" size="sm">
															Estándar Base
														</Badge>
													)}
												</div>
												{profile.description && (
													<div className="text-muted-foreground text-xs">
														{profile.description}
													</div>
												)}
											</TableCell>
											<TableCell size="large" className="whitespace-normal py-1">
												{profile.cargos.length > 0 ? (
													<div className="flex flex-wrap gap-1">
														{profile.cargos.slice(0, 3).map(cargo => (
															<Badge
																key={cargo.id}
																variant="neutral"
																size="sm"
															>
																{cargo.name}
															</Badge>
														))}
														{profile.cargos.length > 3 && (
															<Badge variant="outline" size="sm">
																+{profile.cargos.length - 3}
															</Badge>
														)}
													</div>
												) : (
													<span className="text-muted-foreground text-xs">
														{profile.isBaseDefault ? 'Todos' : 'Ninguno'}
													</span>
												)}
											</TableCell>
											<TableCell size="large" className="whitespace-normal py-1">
												{profile.categories.length > 0 ? (
													<div className="flex flex-wrap gap-1">
														{profile.categories.slice(0, 3).map(cat => (
															<Badge
																key={cat.id}
																variant="outline"
																size="sm"
															>
																{cat.name}
															</Badge>
														))}
														{profile.categories.length > 3 && (
															<Badge variant="outline" size="sm">
																+{profile.categories.length - 3}
															</Badge>
														)}
													</div>
												) : (
													<span className="text-muted-foreground text-xs">
														Todas
													</span>
												)}
											</TableCell>
											<TableCell size="medium" className="whitespace-normal py-1">
												<div className="text-xs font-medium">
													{profile.items.length}{' '}
													{profile.items.length === 1
														? 'programa'
														: 'programas'}
												</div>
												<div className="text-muted-foreground text-[11px]">
													{requiredCount} obligatorios
												</div>
											</TableCell>
											<TableCell size="xSmall">
												<Badge
													variant={
														profile.isActive ? 'success-soft' : 'neutral'
													}
													size="sm"
												>
													{profile.isActive ? 'Activo' : 'Inactivo'}
												</Badge>
											</TableCell>
											{showActionsColumn && (
												<TableCell
													size="small"
													align="right"
													stickyRight
													className="pe-2"
												>
													<div className="flex items-center justify-end gap-1">
														{canApply && profile.isActive && (
															<IconButton
																label={`Aplicar perfil ${profile.name} a un equipo`}
																size="sm"
																color="ghost"
																onClick={() => openApplyModal(profile)}
																className="text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400 border-transparent"
																icon={
																	<Icon
																		name="laptopMinimalCheck"
																		className="h-4 w-4"
																	/>
																}
															/>
														)}
														{canUpdate && (
															<IconButton
																label={`Editar perfil ${profile.name}`}
																size="sm"
																color="ghost"
																onClick={() => openEditModal(profile)}
																className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
																icon={
																	<Icon
																		name="edit"
																		className="h-4 w-4"
																	/>
																}
															/>
														)}
														{canDelete && (
															<IconButton
																label={`Eliminar perfil ${profile.name}`}
																size="sm"
																color="ghost"
																onClick={() => setPendingDelete(profile)}
																className="text-rojo hover:bg-rojo/10 border-transparent"
																icon={
																	<Icon
																		name="trash"
																		className="h-4 w-4"
																	/>
																}
															/>
														)}
													</div>
												</TableCell>
											)}
										</TableRow>
									)
								})
							)}
						</TableBody>
					</Table>
				</div>
			</TablePageWrapper>

			<PaginationBar
				total={total}
				currentPage={pageNumber}
				totalPages={totalPages}
				pageSize={pageSize}
				registerOptions={[10, 25, 50]}
				handlePageClick={({ selected }) => setPageNumber(selected + 1)}
				handlePageSize={nextSize => {
					setPageSize(nextSize)
					setPageNumber(1)
				}}
			/>

			<SoftwareModalFrame
				dialogRef={formDialogRef}
				open={isFormOpen}
				onOpenChange={open => {
					if (!open) closeFormModal()
				}}
				title={
					formValues.id
						? 'Editar perfil estándar de software'
						: 'Nuevo perfil estándar de software'
				}
				subtitle="Define un paquete base o asociado a cargos/categorías para automatizar instalaciones."
				formError={hasConflict ? null : formError}
				isSubmitting={saveMutation.isPending}
				submitText={formValues.id ? 'Guardar cambios' : 'Crear perfil'}
				onSubmit={handleSubmit}
				onClose={closeFormModal}
				size="xl"
			>
				{hasConflict && (
					<Alert variant="warning">
						<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h4">Conflicto de versión (409)</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>
								{formError ||
									'Otro usuario modificó este perfil. Recarga los datos antes de guardar.'}
							</span>
							<Button
								type="button"
								color="orange"
								size="content"
								buttonSize="small"
								disabled={isReloadingConflict}
								text={isReloadingConflict ? 'Recargando...' : 'Recargar perfil'}
								onClick={() => {
									void handleReloadAfterConflict()
								}}
							/>
						</AlertDescription>
					</Alert>
				)}

				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					<CompactInput
						id="profile-form-name"
						label="Nombre del perfil"
						required
						placeholder="Ej. Estándar Base Corporativo o Cajero Agencia"
						value={formValues.name}
						onChange={value => setFormValues(prev => ({ ...prev, name: value }))}
					/>

					<div className="flex flex-wrap items-center gap-4 pt-1">
						<Checkbox
							text="Estándar base (aplica a todo equipo)"
							name="isBaseDefault"
							value={formValues.isBaseDefault}
							onChange={event =>
								setFormValues(prev => ({
									...prev,
									isBaseDefault: event.target.checked
								}))
							}
						/>
						<Checkbox
							text="Perfil activo"
							name="isActive"
							value={formValues.isActive}
							onChange={event =>
								setFormValues(prev => ({ ...prev, isActive: event.target.checked }))
							}
						/>
					</div>
				</div>

				<CompactTextarea
					id="profile-form-description"
					label="Descripción"
					rows={2}
					placeholder="Describe cuándo aplica este paquete estándar..."
					value={formValues.description}
					onChange={value => setFormValues(prev => ({ ...prev, description: value }))}
				/>

				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					<div className="border-border/70 space-y-2 rounded-lg border p-3">
						<p className="text-foreground text-xs font-semibold">
							Cargos asociados ({formValues.cargoIds.length})
						</p>
						<div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
							{cargosList.map(cargo => {
								const selected = formValues.cargoIds.includes(cargo.id)
								return (
									<button
										key={cargo.id}
										type="button"
										aria-pressed={selected}
										onClick={() => handleToggleSelection('cargoIds', cargo.id)}
										className={
											selected
												? 'border-azul bg-azul rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-white'
												: 'border-border bg-muted/40 text-foreground hover:bg-muted rounded-full border px-2.5 py-0.5 text-[11px]'
										}
									>
										{cargo.name}
									</button>
								)
							})}
						</div>
					</div>

					<div className="border-border/70 space-y-2 rounded-lg border p-3">
						<p className="text-foreground text-xs font-semibold">
							Categorías de equipo ({formValues.categoryIds.length})
						</p>
						<div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
							{categoriesList.map(category => {
								const selected = formValues.categoryIds.includes(category.id)
								return (
									<button
										key={category.id}
										type="button"
										aria-pressed={selected}
										onClick={() =>
											handleToggleSelection('categoryIds', category.id)
										}
										className={
											selected
												? 'border-azul bg-azul rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-white'
												: 'border-border bg-muted/40 text-foreground hover:bg-muted rounded-full border px-2.5 py-0.5 text-[11px]'
										}
									>
										{category.name}
									</button>
								)
							})}
						</div>
					</div>
				</div>

				<div className="border-border/70 space-y-3 rounded-lg border p-3">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<p className="text-foreground text-xs font-semibold">
							Programas incluidos en el paquete ({formValues.items.length})
						</p>
						<Button
							type="button"
							color="blanco"
							size="content"
							buttonSize="small"
							text="Agregar programa"
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-3.5 w-3.5" />}
							onClick={handleAddItem}
						/>
					</div>

					<div className="space-y-2.5">
						{formValues.items.map((item, index) => {
							const itemLicenses = item.softwareId
								? (licensesBySoftware.get(item.softwareId) ?? [])
								: []
							return (
								<div
									key={`profile-item-${index}`}
									className="border-border/60 bg-muted/20 grid grid-cols-1 items-center gap-2 rounded-lg border p-2.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)_auto_auto]"
								>
									<SoftwareSelectField
										inModal
										id={`profile-item-sw-${index}`}
										label="Programa"
										value={item.softwareId}
										options={softwareOptions}
										placeholder="Selecciona software..."
										onValueChange={nextSw =>
											handleItemChange(index, {
												softwareId: nextSw,
												defaultLicenseId: ''
											})
										}
									/>

									<SoftwareSelectField
										inModal
										id={`profile-item-lic-${index}`}
										label="Licencia por defecto"
										value={item.defaultLicenseId}
										allLabel="Sin licencia fija"
										disabled={!item.softwareId || itemLicenses.length === 0}
										options={itemLicenses}
										onValueChange={nextLic =>
											handleItemChange(index, { defaultLicenseId: nextLic })
										}
									/>

									<Checkbox
										text="Obligatorio"
										name={`item-required-${index}`}
										value={item.isRequired}
										onChange={event =>
											handleItemChange(index, {
												isRequired: event.target.checked
											})
										}
									/>

									<IconButton
										label={`Quitar programa ${index + 1}`}
										size="sm"
										color="ghost"
										disabled={formValues.items.length === 1}
										onClick={() => handleRemoveItem(index)}
										className="text-rojo hover:bg-rojo/10 border-transparent"
										icon={<Icon name="trash" className="h-4 w-4" />}
									/>
								</div>
							)
						})}
					</div>
				</div>
			</SoftwareModalFrame>

			<Dialog
				ref={deleteDialogRef}
				open={Boolean(pendingDelete)}
				onOpenChange={open => {
					if (!open) setPendingDelete(null)
				}}
				size="sm"
				ariaLabel="Confirmar eliminación de perfil estándar"
			>
				<ConfirmationModal
					title="Eliminar perfil estándar"
					description={`¿Seguro que deseas eliminar el perfil "${pendingDelete?.name ?? ''}"? Esta acción no elimina el software ya asignado a los equipos.`}
					confirmText="Eliminar perfil"
					cancelText="Cancelar"
					isLoading={deleteMutation.isPending}
					onConfirm={handleConfirmDelete}
					onCancel={() => setPendingDelete(null)}
				/>
			</Dialog>

			{applyTarget && (
				<SoftwareModalFrame
					dialogRef={applyDialogRef}
					open={Boolean(applyTarget)}
					onOpenChange={open => {
						if (!open) closeApplyModal()
					}}
					size="md"
					title="Aplicar perfil estándar a equipo"
					subtitle={`Perfil: ${applyTarget.name} (${applyTarget.items.length} ${applyTarget.items.length === 1 ? 'programa' : 'programas'})`}
					formError={applyError}
					isSubmitting={applyMutation.isPending}
					submitText="Aplicar al equipo"
					onSubmit={handleApplySubmit}
					onClose={closeApplyModal}
				>
					<DeviceCombobox
						name="applyDeviceId"
						label="Equipo destino *"
						value={applyDeviceId}
						handleChange={(_name, val) => setApplyDeviceId(String(val ?? ''))}
					/>

					<Checkbox
						text="Aplicar solo programas obligatorios"
						name="applyOnlyRequired"
						value={applyOnlyRequired}
						onChange={event => setApplyOnlyRequired(event.target.checked)}
					/>

					<p className="text-muted-foreground text-xs">
						Solo se crearán las asignaciones que el equipo no tenga registradas
						actualmente, respetando la licencia por defecto definida en el perfil.
					</p>
				</SoftwareModalFrame>
			)}
		</div>
	)
}
