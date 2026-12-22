import { useMemo, useRef, useState } from 'react'
import {
	buildKnownErrorPayload,
	KNOWN_ERROR_SEVERITIES,
	KNOWN_ERROR_SEVERITY_BADGE_VARIANT,
	KNOWN_ERROR_SEVERITY_LABELS,
	KNOWN_ERROR_STATUS_BADGE_VARIANT,
	KNOWN_ERROR_STATUS_LABELS,
	KNOWN_ERROR_STATUSES,
	type KnownErrorDto,
	type KnownErrorFormValues,
	type KnownErrorSeverity,
	type KnownErrorStatus,
	validateKnownErrorForm
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import {
	useDeleteKnownErrorMutation,
	useIncrementKnownErrorOccurrenceMutation,
	useKnownErrorsList,
	useSaveKnownErrorMutation,
	useVerifyKnownErrorMutation
} from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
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
import { KbScopeAssociationsField } from './KbScopeAssociationsField'

interface KnownErrorsPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canVerify: boolean
	canDelete: boolean
}

const INITIAL_KNOWN_ERROR_FORM: KnownErrorFormValues = {
	code: '',
	technicalCode: '',
	title: '',
	symptoms: '',
	rootCause: '',
	resolutionSteps: '',
	workaround: '',
	severity: 'MEDIUM',
	status: 'DRAFT',
	occurrenceCount: '0',
	categoryIds: [],
	modelIds: [],
	softwareIds: [],
	operatingSystemFamilyIds: []
}

const SEVERITY_OPTIONS = KNOWN_ERROR_SEVERITIES.map(value => ({
	value,
	label: KNOWN_ERROR_SEVERITY_LABELS[value]
}))

const STATUS_OPTIONS = KNOWN_ERROR_STATUSES.map(value => ({
	value,
	label: KNOWN_ERROR_STATUS_LABELS[value]
}))

function toFormValues(item: KnownErrorDto): KnownErrorFormValues {
	return {
		id: item.id,
		code: item.code,
		technicalCode: item.technicalCode ?? '',
		title: item.title,
		symptoms: item.symptoms,
		rootCause: item.rootCause ?? '',
		resolutionSteps: item.resolutionSteps,
		workaround: item.workaround ?? '',
		severity: item.severity,
		status: item.status,
		occurrenceCount: String(item.occurrenceCount ?? 0),
		categoryIds: item.categoryIds ?? [],
		modelIds: item.modelIds ?? [],
		softwareIds: item.softwareIds ?? [],
		operatingSystemFamilyIds: item.operatingSystemFamilyIds ?? []
	}
}

export function KnownErrorsPanel({
	canCreate,
	canUpdate,
	canVerify,
	canDelete
}: KnownErrorsPanelProps) {
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [severity, setSeverity] = useState('')
	const [status, setStatus] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [formValues, setFormValues] = useState<KnownErrorFormValues>(INITIAL_KNOWN_ERROR_FORM)
	const [formError, setFormError] = useState<string | null>(null)

	const [viewTarget, setViewTarget] = useState<KnownErrorDto | null>(null)
	const [verifyTarget, setVerifyTarget] = useState<KnownErrorDto | null>(null)
	const [verifyStatus, setVerifyStatus] = useState<KnownErrorStatus>('ACTIVE')
	const [verifyError, setVerifyError] = useState<string | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<KnownErrorDto | null>(null)

	const formDialogRef = useRef<ModalRef>(null)
	const viewDialogRef = useRef<ModalRef>(null)
	const verifyDialogRef = useRef<ModalRef>(null)
	const deleteDialogRef = useRef<ModalRef>(null)

	const query = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			severity: severity || undefined,
			status: status || undefined
		}),
		[pageNumber, pageSize, debouncedSearch, severity, status]
	)

	const { data, isLoading, isError, refetch } = useKnownErrorsList(query)
	const saveMutation = useSaveKnownErrorMutation()
	const incrementMutation = useIncrementKnownErrorOccurrenceMutation()
	const verifyMutation = useVerifyKnownErrorMutation()
	const deleteMutation = useDeleteKnownErrorMutation()

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0

	const openCreateModal = () => {
		setFormValues(INITIAL_KNOWN_ERROR_FORM)
		setFormError(null)
		setIsFormOpen(true)
		formDialogRef.current?.handleOpen()
	}

	const openEditModal = (item: KnownErrorDto) => {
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

	const openViewModal = (item: KnownErrorDto) => {
		setViewTarget(item)
		viewDialogRef.current?.handleOpen()
	}

	const closeViewModal = () => {
		setViewTarget(null)
		viewDialogRef.current?.handleClose()
	}

	const openVerifyModal = (item: KnownErrorDto) => {
		setVerifyTarget(item)
		setVerifyStatus(item.status === 'ACTIVE' ? 'MITIGATED' : 'ACTIVE')
		setVerifyError(null)
		verifyDialogRef.current?.handleOpen()
	}

	const closeVerifyModal = () => {
		setVerifyTarget(null)
		setVerifyError(null)
		verifyDialogRef.current?.handleClose()
	}

	const openDeleteModal = (item: KnownErrorDto) => {
		setDeleteTarget(item)
		deleteDialogRef.current?.handleOpen()
	}

	const closeDeleteModal = () => {
		setDeleteTarget(null)
		deleteDialogRef.current?.handleClose()
	}

	const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateKnownErrorForm(formValues)
		if (validationError) {
			setFormError(validationError)
			return
		}
		setFormError(null)
		try {
			await saveMutation.mutateAsync({
				id: formValues.id,
				payload: buildKnownErrorPayload(formValues)
			})
			closeFormModal()
		} catch (error) {
			setFormError(
				error instanceof Error ? error.message : 'No se pudo guardar el error conocido.'
			)
		}
	}

	const handleVerifySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!verifyTarget) return
		setVerifyError(null)
		try {
			await verifyMutation.mutateAsync({ id: verifyTarget.id, status: verifyStatus })
			closeVerifyModal()
		} catch (error) {
			setVerifyError(
				error instanceof Error ? error.message : 'No se pudo verificar el error.'
			)
		}
	}

	const handleConfirmDelete = async () => {
		if (!deleteTarget) return
		try {
			await deleteMutation.mutateAsync(deleteTarget.id)
			closeDeleteModal()
		} catch {
			// Notificado por EventManager
		}
	}

	const hasActiveFilters = Boolean(search || severity || status)

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Typography variant="h2" color="azul" className="text-lg">
								Errores Conocidos (KEDB)
							</Typography>
							<Badge variant="outline" size="sm">
								{total} registrados
							</Badge>
						</div>
						<Typography variant="p" option="small" color="gris">
							Base de diagnóstico rápido con síntomas, causa raíz, solución temporal y
							pasos de resolución verificados.
						</Typography>
					</div>

					{canCreate && (
						<Button
							type="button"
							color="blue"
							buttonSize="medium"
							size="content"
							text="Nuevo error conocido"
							onClick={openCreateModal}
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<CompactInput
						label="Buscar código o falla"
						placeholder="Ej. ERR-VPN, BSOD, impresora..."
						value={search}
						onChange={val => {
							setSearch(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Severidad"
						value={severity}
						options={SEVERITY_OPTIONS}
						allLabel="Todas las severidades"
						onValueChange={val => {
							setSeverity(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Estado"
						value={status}
						options={STATUS_OPTIONS}
						allLabel="Todos los estados"
						onValueChange={val => {
							setStatus(val)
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
								onClick={() => {
									setSearch('')
									setSeverity('')
									setStatus('')
									setPageNumber(1)
								}}
							/>
						)}
					</div>
				</div>
			</DetailsBoxWrapper>

			{isError && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">No se pudieron cargar los errores conocidos</AlertTitle>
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
				<div className="border-border/70 bg-card w-full overflow-x-auto rounded-xl border shadow-xs">
					<Table className="w-full">
						<TableHeader>
							<TableRow>
								<TableHead size="medium">Código</TableHead>
								<TableHead size="xxLarge">Título / Síntomas</TableHead>
								<TableHead size="small">Severidad</TableHead>
								<TableHead size="small">Estado</TableHead>
								<TableHead size="small">Ocurrencias</TableHead>
								<TableHead size="small">Actualización</TableHead>
								<TableHead size="large" className="text-right">
									Acciones
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({ length: 5 }).map((_, index) => (
									<TableRow key={`ke-skeleton-${index}`}>
										<TableCell size="auto" colSpan={7}>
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
										<TableCell size="medium" className="whitespace-normal py-1.5">
											<div className="font-mono text-xs font-semibold">
												{item.code}
											</div>
											{item.technicalCode && (
												<div className="text-muted-foreground font-mono text-[11px]">
													{item.technicalCode}
												</div>
											)}
										</TableCell>
										<TableCell size="xxLarge" className="whitespace-normal py-1.5">
											<div className="font-semibold">{item.title}</div>
											<div className="text-muted-foreground line-clamp-1 text-xs">
												{item.symptoms}
											</div>
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={
													KNOWN_ERROR_SEVERITY_BADGE_VARIANT[
														item.severity
													] ?? 'neutral'
												}
												size="sm"
											>
												{KNOWN_ERROR_SEVERITY_LABELS[item.severity] ??
													item.severity}
											</Badge>
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={
													KNOWN_ERROR_STATUS_BADGE_VARIANT[
														item.status
													] ?? 'neutral'
												}
												size="sm"
											>
												{KNOWN_ERROR_STATUS_LABELS[item.status] ??
													item.status}
											</Badge>
										</TableCell>
										<TableCell size="small">
											<div className="flex items-center gap-1.5">
												<Badge variant="outline" size="sm">
													{item.occurrenceCount}
												</Badge>
												{canUpdate && (
													<button
														type="button"
														aria-label={`Sumar ocurrencia a ${item.code}`}
														disabled={incrementMutation.isPending}
														onClick={() => {
															void incrementMutation.mutateAsync(
																item.id
															)
														}}
														className="border-border hover:bg-muted rounded border px-1.5 py-0.5 text-[11px] font-semibold transition"
													>
														+1
													</button>
												)}
											</div>
										</TableCell>
										<TableCell size="small" className="text-xs">
											{formatIsoDate(item.updatedAt ?? item.createdAt)}
										</TableCell>
										<TableCell size="large" align="right" className="pe-2">
											<div className="flex items-center justify-end gap-1">
												<button
													type="button"
													aria-label={`Ver detalle de ${item.code}`}
													onClick={() => openViewModal(item)}
													className="text-foreground hover:bg-muted rounded-md p-1.5 transition"
												>
													<Icon
														name="eye"
														aria-hidden="true"
														className="h-4 w-4"
													/>
												</button>
												{canVerify && (
													<button
														type="button"
														aria-label={`Verificar ${item.code}`}
														onClick={() => openVerifyModal(item)}
														className="text-emerald-600 hover:bg-emerald-500/10 rounded-md p-1.5 transition dark:text-emerald-400"
													>
														<Icon
															name="checkCircle2"
															aria-hidden="true"
															className="h-4 w-4"
														/>
													</button>
												)}
												{canUpdate && (
													<button
														type="button"
														aria-label={`Editar ${item.code}`}
														onClick={() => openEditModal(item)}
														className="text-azul hover:bg-azul/10 dark:text-azul-300 rounded-md p-1.5 transition"
													>
														<Icon
															name="edit"
															aria-hidden="true"
															className="h-4 w-4"
														/>
													</button>
												)}
												{canDelete && (
													<button
														type="button"
														aria-label={`Eliminar ${item.code}`}
														onClick={() => openDeleteModal(item)}
														className="text-rojo hover:bg-rojo/10 rounded-md p-1.5 transition"
													>
														<Icon
															name="trash"
															aria-hidden="true"
															className="h-4 w-4"
														/>
													</button>
												)}
											</div>
										</TableCell>
									</TableRow>
								))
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
				onOpenChange={setIsFormOpen}
				size="xl"
				title={formValues.id ? 'Editar Error Conocido' : 'Registrar Error Conocido'}
				subtitle="Documenta síntomas, causa raíz y procedimiento de resolución."
				formError={formError}
				isSubmitting={saveMutation.isPending}
				submitText={formValues.id ? 'Guardar cambios' : 'Crear registro'}
				onSubmit={handleFormSubmit}
				onClose={closeFormModal}
			>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<CompactInput
						label="Código * (se guarda en mayúsculas)"
						value={formValues.code}
						onChange={val => setFormValues(prev => ({ ...prev, code: val }))}
						required
						placeholder="Ej. ERR-VPN-01"
					/>
					<CompactInput
						label="Código técnico / Error del sistema"
						value={formValues.technicalCode}
						onChange={val => setFormValues(prev => ({ ...prev, technicalCode: val }))}
						placeholder="Ej. 0x80070005 / ERR_TIMEOUT"
					/>
					<CompactInput
						label="Título *"
						value={formValues.title}
						onChange={val => setFormValues(prev => ({ ...prev, title: val }))}
						required
						placeholder="Ej. Fallo de autenticación en impresora red"
					/>
					<div className="grid grid-cols-3 gap-2">
						<SoftwareSelectField
							inModal
							label="Severidad *"
							value={formValues.severity}
							options={SEVERITY_OPTIONS}
							onValueChange={val =>
								setFormValues(prev => ({
									...prev,
									severity: val as KnownErrorSeverity
								}))
							}
						/>
						<SoftwareSelectField
							inModal
							label="Estado"
							value={formValues.status}
							options={STATUS_OPTIONS}
							onValueChange={val =>
								setFormValues(prev => ({
									...prev,
									status: val as KnownErrorStatus
								}))
							}
						/>
						<CompactInput
							label="Ocurrencias"
							type="number"
							min={0}
							step={1}
							value={formValues.occurrenceCount}
							onChange={val =>
								setFormValues(prev => ({ ...prev, occurrenceCount: val }))
							}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<CompactTextarea
						label="Síntomas * (mín. 5 caracteres)"
						rows={3}
						value={formValues.symptoms}
						onChange={val => setFormValues(prev => ({ ...prev, symptoms: val }))}
						required
					/>
					<CompactTextarea
						label="Causa raíz (opcional)"
						rows={3}
						value={formValues.rootCause}
						onChange={val => setFormValues(prev => ({ ...prev, rootCause: val }))}
					/>
					<CompactTextarea
						label="Pasos de resolución * (mín. 5 caracteres)"
						rows={4}
						value={formValues.resolutionSteps}
						onChange={val =>
							setFormValues(prev => ({ ...prev, resolutionSteps: val }))
						}
						required
					/>
					<CompactTextarea
						label="Solución temporal / Workaround (opcional)"
						rows={4}
						value={formValues.workaround}
						onChange={val => setFormValues(prev => ({ ...prev, workaround: val }))}
					/>
				</div>

				{isFormOpen && (
					<KbScopeAssociationsField
						value={{
							categoryIds: formValues.categoryIds,
							modelIds: formValues.modelIds,
							softwareIds: formValues.softwareIds,
							operatingSystemFamilyIds: formValues.operatingSystemFamilyIds
						}}
						onChange={scope => setFormValues(prev => ({ ...prev, ...scope }))}
					/>
				)}
			</SoftwareModalFrame>

			<Dialog
				ref={viewDialogRef}
				open={Boolean(viewTarget)}
				onOpenChange={open => {
					if (!open) setViewTarget(null)
				}}
				size="xl"
				ariaLabel={viewTarget ? `Detalle de ${viewTarget.code}` : 'Detalle de error conocido'}
			>
				{viewTarget && (
					<>
						<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
							<div className="space-y-1">
								<Typography variant="h3" color="white">
									{viewTarget.code} · {viewTarget.title}
								</Typography>
								<p className="text-xs text-white/80">
									Severidad: {KNOWN_ERROR_SEVERITY_LABELS[viewTarget.severity]} ·
									Estado: {KNOWN_ERROR_STATUS_LABELS[viewTarget.status]} ·
									Ocurrencias: {viewTarget.occurrenceCount}
								</p>
							</div>
							<button
								type="button"
								aria-label="Cerrar detalle de error"
								onClick={closeViewModal}
								className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
							>
								<Icon name="x" aria-hidden="true" className="h-4 w-4" />
							</button>
						</div>
						<div className="space-y-4 p-5 text-sm">
							<div>
								<h4 className="font-semibold">Síntomas</h4>
								<p className="text-muted-foreground whitespace-pre-wrap">
									{viewTarget.symptoms}
								</p>
							</div>
							{viewTarget.rootCause && (
								<div>
									<h4 className="font-semibold">Causa raíz</h4>
									<p className="text-muted-foreground whitespace-pre-wrap">
										{viewTarget.rootCause}
									</p>
								</div>
							)}
							<div>
								<h4 className="font-semibold">Pasos de resolución</h4>
								<p className="bg-muted/50 border-border rounded-lg border p-3 whitespace-pre-wrap">
									{viewTarget.resolutionSteps}
								</p>
							</div>
							{viewTarget.workaround && (
								<div>
									<h4 className="font-semibold">Solución temporal (Workaround)</h4>
									<p className="text-muted-foreground whitespace-pre-wrap">
										{viewTarget.workaround}
									</p>
								</div>
							)}
							<div className="border-border flex justify-end border-t pt-4">
								<Button
									type="button"
									color="gray"
									buttonSize="medium"
									size="content"
									text="Cerrar"
									onClick={closeViewModal}
								/>
							</div>
						</div>
					</>
				)}
			</Dialog>

			<SoftwareModalFrame
				dialogRef={verifyDialogRef}
				open={Boolean(verifyTarget)}
				onOpenChange={open => {
					if (!open) setVerifyTarget(null)
				}}
				size="md"
				title="Verificar / Cambiar estado"
				subtitle={verifyTarget ? `${verifyTarget.code} — ${verifyTarget.title}` : undefined}
				formError={verifyError}
				isSubmitting={verifyMutation.isPending}
				submitText="Actualizar estado"
				onSubmit={handleVerifySubmit}
				onClose={closeVerifyModal}
			>
				<SoftwareSelectField
					inModal
					label="Estado del error conocido"
					value={verifyStatus}
					options={STATUS_OPTIONS}
					onValueChange={val => setVerifyStatus(val as KnownErrorStatus)}
				/>
			</SoftwareModalFrame>

			<Dialog
				ref={deleteDialogRef}
				open={Boolean(deleteTarget)}
				onOpenChange={open => {
					if (!open) setDeleteTarget(null)
				}}
				size="sm"
				ariaLabel="Confirmar eliminación de error conocido"
			>
				<ConfirmationModal
					title="Eliminar error conocido"
					description={
						deleteTarget
							? `¿Seguro que deseas eliminar el registro "${deleteTarget.code}"?`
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
