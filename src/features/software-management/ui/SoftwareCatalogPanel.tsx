import { useMemo, useRef, useState } from 'react'
import { useGetAllOperatingSystemFamily } from '@/entities/devices/features/operatingSystem/operatingSystemFamily/infra/hook/useGetAllOperatingSystem'
import {
	buildSoftwarePayload,
	SOFTWARE_APPROVAL_BADGE_VARIANT,
	SOFTWARE_APPROVAL_LABELS,
	SOFTWARE_APPROVAL_STATUSES,
	SOFTWARE_LICENSE_MODEL_LABELS,
	SOFTWARE_LICENSE_MODELS,
	SOFTWARE_TYPE_LABELS,
	SOFTWARE_TYPES,
	type SoftwareApprovalStatus,
	type SoftwareDto,
	type SoftwareFormValues,
	type SoftwareLicenseModel,
	type SoftwareType,
	validateSoftwareForm
} from '@/entities/software/domain/software.types'
import {
	useDeleteSoftwareMutation,
	useSaveSoftwareMutation,
	useSoftwareList
} from '@/entities/software/infra/useSoftwareQueries'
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
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import Typography from '@/shared/ui/Typography'
import { SoftwareModalFrame } from './SoftwareModalFrame'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareCatalogPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canDelete: boolean
}

const INITIAL_SOFTWARE_FORM: SoftwareFormValues = {
	name: '',
	publisher: '',
	softwareType: 'UTILITY',
	licenseModel: 'FREEWARE',
	approvalStatus: 'APPROVED',
	officialUrl: '',
	description: '',
	isActive: true,
	compatibleOsFamilies: []
}

const TYPE_OPTIONS = SOFTWARE_TYPES.map(value => ({
	value,
	label: SOFTWARE_TYPE_LABELS[value]
}))

const LICENSE_MODEL_OPTIONS = SOFTWARE_LICENSE_MODELS.map(value => ({
	value,
	label: SOFTWARE_LICENSE_MODEL_LABELS[value]
}))

const APPROVAL_OPTIONS = SOFTWARE_APPROVAL_STATUSES.map(value => ({
	value,
	label: SOFTWARE_APPROVAL_LABELS[value]
}))

type CompatibleOsFamilyEntry = string | { id: string; name?: string }

function resolveOsFamilyId(entry: CompatibleOsFamilyEntry): string {
	return typeof entry === 'string' ? entry : entry.id
}

function resolveOsFamilyLabel(
	entry: CompatibleOsFamilyEntry,
	osFamilyNameById: Map<string, string>
): string {
	if (typeof entry === 'string') {
		return osFamilyNameById.get(entry) ?? entry
	}
	return entry.name ?? osFamilyNameById.get(entry.id) ?? entry.id
}

function toFormValues(item: SoftwareDto): SoftwareFormValues {
	return {
		id: item.id,
		name: item.name,
		publisher: item.publisher,
		softwareType: item.softwareType,
		licenseModel: item.licenseModel,
		approvalStatus: item.approvalStatus ?? 'APPROVED',
		officialUrl: item.officialUrl ?? '',
		description: item.description ?? '',
		isActive: item.isActive ?? true,
		compatibleOsFamilies: (item.compatibleOsFamilies ?? []).map(entry =>
			resolveOsFamilyId(entry as CompatibleOsFamilyEntry)
		)
	}
}

export function SoftwareCatalogPanel({
	canCreate,
	canUpdate,
	canDelete
}: SoftwareCatalogPanelProps) {
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [softwareType, setSoftwareType] = useState('')
	const [licenseModel, setLicenseModel] = useState('')
	const [approvalStatus, setApprovalStatus] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [formValues, setFormValues] = useState<SoftwareFormValues>(INITIAL_SOFTWARE_FORM)
	const [formError, setFormError] = useState<string | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<SoftwareDto | null>(null)

	const formDialogRef = useRef<ModalRef>(null)
	const deleteDialogRef = useRef<ModalRef>(null)

	const query = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			softwareType: softwareType || undefined,
			licenseModel: licenseModel || undefined,
			approvalStatus: approvalStatus || undefined
		}),
		[pageNumber, pageSize, debouncedSearch, softwareType, licenseModel, approvalStatus]
	)

	const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
		useSoftwareList(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const { data: osFamiliesData } = useGetAllOperatingSystemFamily({ pageSize: 50 })
	const saveMutation = useSaveSoftwareMutation()
	const deleteMutation = useDeleteSoftwareMutation()

	const osFamilyNameById = useMemo(() => {
		const map = new Map<string, string>()
		for (const fam of osFamiliesData?.data ?? []) {
			map.set(fam.id, fam.name)
		}
		return map
	}, [osFamiliesData])

	const osFamilies = osFamiliesData?.data ?? []
	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0
	const showActionsColumn = canUpdate || canDelete

	const openCreateModal = () => {
		setFormValues(INITIAL_SOFTWARE_FORM)
		setFormError(null)
		setIsFormOpen(true)
		formDialogRef.current?.handleOpen()
	}

	const openEditModal = (item: SoftwareDto) => {
		setFormValues(toFormValues(item))
		setFormError(null)
		setIsFormOpen(true)
		formDialogRef.current?.handleOpen()
	}

	const closeFormModal = () => {
		setIsFormOpen(false)
		setFormError(null)
		formDialogRef.current?.handleClose()
	}

	const openDeleteModal = (item: SoftwareDto) => {
		setDeleteTarget(item)
		deleteDialogRef.current?.handleOpen()
	}

	const closeDeleteModal = () => {
		setDeleteTarget(null)
		deleteDialogRef.current?.handleClose()
	}

	const toggleOsFamily = (familyId: string) => {
		setFormValues(prev => {
			const exists = prev.compatibleOsFamilies.includes(familyId)
			return {
				...prev,
				compatibleOsFamilies: exists
					? prev.compatibleOsFamilies.filter(id => id !== familyId)
					: [...prev.compatibleOsFamilies, familyId]
			}
		})
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateSoftwareForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		try {
			await saveMutation.mutateAsync({
				id: formValues.id,
				payload: buildSoftwarePayload(formValues)
			})
			closeFormModal()
		} catch (error) {
			setFormError(error instanceof Error ? error.message : 'No se pudo guardar el software.')
		}
	}

	const handleConfirmDelete = async () => {
		if (!deleteTarget) return
		try {
			await deleteMutation.mutateAsync(deleteTarget.id)
			closeDeleteModal()
		} catch {
			// El error se notifica mediante el observer global de eventos
		}
	}

	const clearFilters = () => {
		setSearch('')
		setSoftwareType('')
		setLicenseModel('')
		setApprovalStatus('')
		setPageNumber(1)
	}

	const hasActiveFilters = Boolean(search || softwareType || licenseModel || approvalStatus)

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Typography variant="h2" color="azul" className="text-lg">
								Catálogo de Software
							</Typography>
							<Badge variant="outline" size="sm">
								{total} registrados
							</Badge>
						</div>
						<Typography variant="p" option="small" color="gris">
							Aplicaciones autorizadas, modelo de licenciamiento y compatibilidad con
							familias de sistema operativo.
						</Typography>
					</div>

					{canCreate && (
						<Button
							type="button"
							color="blue"
							buttonSize="medium"
							size="content"
							text="Nuevo software"
							onClick={openCreateModal}
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
					<CompactInput
						label="Buscar software o fabricante"
						placeholder="Ej. LibreOffice, CrowdStrike..."
						value={search}
						onChange={value => {
							setSearch(value)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Tipo de software"
						value={softwareType}
						options={TYPE_OPTIONS}
						allLabel="Todos los tipos"
						onValueChange={val => {
							setSoftwareType(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Modelo de licencia"
						value={licenseModel}
						options={LICENSE_MODEL_OPTIONS}
						allLabel="Todos los modelos"
						onValueChange={val => {
							setLicenseModel(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Estado de aprobación"
						value={approvalStatus}
						options={APPROVAL_OPTIONS}
						allLabel="Todos los estados"
						onValueChange={val => {
							setApprovalStatus(val)
							setPageNumber(1)
						}}
					/>
					<div className="flex items-end">
						{hasActiveFilters && (
							<Button
								type="button"
								color="gray"
								buttonSize="small"
								size="content"
								text="Limpiar filtros"
								onClick={clearFilters}
							/>
						)}
					</div>
				</div>
			</DetailsBoxWrapper>

			{isError && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">No se pudo cargar el catálogo de software</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>Ocurrió un error al consultar los registros.</span>
						<Button
							type="button"
							color="blancoRed"
							buttonSize="small"
							size="content"
							text="Reintentar"
							onClick={() => {
								void refetch()
							}}
						/>
					</AlertDescription>
				</Alert>
			)}

			<TablePageWrapper>
				<TableScrollContainer
					isFetching={isRefreshing}
					isStaleData={isStaleData}
					className="border-border/70 bg-card rounded-xl border shadow-xs"
				>
					<Table className="w-full" isFetching={isStaleData}>
						<TableHeader>
							<TableRow>
								<TableHead size="xLarge">Software / Fabricante</TableHead>
								<TableHead size="medium">Tipo</TableHead>
								<TableHead size="medium">Licenciamiento</TableHead>
								<TableHead size="large">S.O. Compatibles</TableHead>
								<TableHead size="small">Aprobación</TableHead>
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
									<TableRow key={`sw-skeleton-${index}`}>
										<TableCell size="auto" colSpan={showActionsColumn ? 7 : 6}>
											<div className="bg-muted h-4 w-full animate-pulse rounded" />
										</TableCell>
									</TableRow>
								))
							) : isError ? (
								<TableCellError />
							) : rows.length === 0 ? (
								<TableCellEmpty />
							) : (
								rows.map(item => (
									<TableRow key={item.id}>
										<TableCell size="xLarge" className="whitespace-normal py-1.5">
											<div className="font-semibold">{item.name}</div>
											<div className="text-muted-foreground text-xs">
												{item.publisher}
											</div>
										</TableCell>
										<TableCell size="medium">
											{SOFTWARE_TYPE_LABELS[item.softwareType] ?? item.softwareType}
										</TableCell>
										<TableCell size="medium">
											{SOFTWARE_LICENSE_MODEL_LABELS[item.licenseModel] ??
												item.licenseModel}
										</TableCell>
										<TableCell size="large" className="whitespace-normal py-1">
											{item.compatibleOsFamilies &&
											item.compatibleOsFamilies.length > 0 ? (
												<div className="flex flex-wrap gap-1">
													{(item.compatibleOsFamilies as CompatibleOsFamilyEntry[]).map(
														entry => {
															const familyId = resolveOsFamilyId(entry)
															return (
																<Badge
																	key={familyId}
																	variant="neutral"
																	size="sm"
																>
																	{resolveOsFamilyLabel(
																		entry,
																		osFamilyNameById
																	)}
																</Badge>
															)
														}
													)}
												</div>
											) : (
												<span className="text-muted-foreground text-xs">
													Multiplataforma / N/A
												</span>
											)}
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={
													SOFTWARE_APPROVAL_BADGE_VARIANT[
														item.approvalStatus
													] ?? 'neutral'
												}
												size="sm"
											>
												{SOFTWARE_APPROVAL_LABELS[item.approvalStatus] ??
													item.approvalStatus}
											</Badge>
										</TableCell>
										<TableCell size="xSmall">
											<Badge
												variant={item.isActive ? 'success-soft' : 'neutral'}
												size="sm"
											>
												{item.isActive ? 'Activo' : 'Inactivo'}
											</Badge>
										</TableCell>
										{showActionsColumn && (
											<TableCell size="small" align="right" stickyRight className="pe-2">
												<div className="flex items-center justify-end gap-1">
													{canUpdate && (
														<IconButton
															label={`Editar ${item.name}`}
															size="sm"
															color="ghost"
															onClick={() => openEditModal(item)}
															className="border-transparent text-azul hover:bg-azul/10 dark:text-azul-300"
															icon={<Icon name="edit" className="h-4 w-4" />}
														/>
													)}
													{canDelete && (
														<IconButton
															label={`Eliminar ${item.name}`}
															size="sm"
															color="ghost"
															onClick={() => openDeleteModal(item)}
															className="border-transparent text-rojo hover:bg-rojo/10"
															icon={<Icon name="trash" className="h-4 w-4" />}
														/>
													)}
												</div>
											</TableCell>
										)}
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</TableScrollContainer>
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
				onOpenChange={setIsFormOpen}
				title={formValues.id ? 'Editar Software' : 'Registrar Nuevo Software'}
				subtitle="Define los metadatos del software en el catálogo corporativo."
				formError={formError}
				isSubmitting={saveMutation.isPending}
				submitText={formValues.id ? 'Guardar cambios' : 'Crear software'}
				onSubmit={handleSubmit}
				onClose={closeFormModal}
			>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<CompactInput
						label="Nombre del software *"
						value={formValues.name}
						onChange={val => setFormValues(prev => ({ ...prev, name: val }))}
						required
						placeholder="Ej. Microsoft Office LTSC 2024"
					/>
					<CompactInput
						label="Fabricante / Editor *"
						value={formValues.publisher}
						onChange={val => setFormValues(prev => ({ ...prev, publisher: val }))}
						required
						placeholder="Ej. Microsoft"
					/>
					<SoftwareSelectField
						inModal
						label="Tipo de software *"
						value={formValues.softwareType}
						options={TYPE_OPTIONS}
						onValueChange={val =>
							setFormValues(prev => ({ ...prev, softwareType: val as SoftwareType }))
						}
					/>
					<SoftwareSelectField
						inModal
						label="Modelo de licenciamiento *"
						value={formValues.licenseModel}
						options={LICENSE_MODEL_OPTIONS}
						onValueChange={val =>
							setFormValues(prev => ({
								...prev,
								licenseModel: val as SoftwareLicenseModel
							}))
						}
					/>
					<SoftwareSelectField
						inModal
						label="Estado de aprobación"
						value={formValues.approvalStatus}
						options={APPROVAL_OPTIONS}
						onValueChange={val =>
							setFormValues(prev => ({
								...prev,
								approvalStatus: val as SoftwareApprovalStatus
							}))
						}
					/>
					<CompactInput
						label="URL oficial (opcional)"
						type="url"
						value={formValues.officialUrl}
						onChange={val => setFormValues(prev => ({ ...prev, officialUrl: val }))}
						placeholder="https://..."
					/>
				</div>

				{osFamilies.length > 0 && (
					<fieldset className="border-border space-y-2 rounded-lg border p-3">
						<legend className="px-1 text-xs font-medium">
							Familias de S.O. compatibles
						</legend>
						<div className="flex flex-wrap gap-3">
							{osFamilies.map(fam => (
								<Checkbox
									key={fam.id}
									id={`sw-os-family-${fam.id}`}
									name={`compatibleOs-${fam.id}`}
									text={fam.name}
									value={formValues.compatibleOsFamilies.includes(fam.id)}
									onChange={() => toggleOsFamily(fam.id)}
								/>
							))}
						</div>
					</fieldset>
				)}

				<CompactTextarea
					label="Descripción (opcional)"
					value={formValues.description}
					onChange={val => setFormValues(prev => ({ ...prev, description: val }))}
					placeholder="Notas técnicas, requisitos mínimos o alcance de uso..."
				/>

				<Checkbox
					id="sw-is-active"
					name="isActive"
					text="Software activo en el catálogo"
					value={formValues.isActive}
					onChange={e =>
						setFormValues(prev => ({ ...prev, isActive: e.target.checked }))
					}
				/>
			</SoftwareModalFrame>

			<Dialog
				ref={deleteDialogRef}
				open={Boolean(deleteTarget)}
				onOpenChange={open => {
					if (!open) setDeleteTarget(null)
				}}
				size="sm"
				ariaLabel="Confirmar eliminación de software"
			>
				<ConfirmationModal
					title="Eliminar software"
					description={
						deleteTarget
							? `¿Seguro que deseas eliminar "${deleteTarget.name}" del catálogo? Esta acción no se puede deshacer.`
							: ''
					}
					confirmText="Eliminar"
					cancelText="Cancelar"
					isLoading={deleteMutation.isPending}
					onConfirm={handleConfirmDelete}
					onCancel={closeDeleteModal}
				/>
			</Dialog>
		</div>
	)
}
