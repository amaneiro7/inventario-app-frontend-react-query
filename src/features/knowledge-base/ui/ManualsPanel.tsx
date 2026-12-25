import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
	hasManualPdf,
	MANUAL_FORMAT_LABELS,
	MANUAL_FORMATS,
	MANUAL_STATUS_BADGE_VARIANT,
	MANUAL_STATUS_LABELS,
	MANUAL_STATUSES,
	MANUAL_TYPE_LABELS,
	MANUAL_TYPES,
	type ManualDto,
	type ManualStatus
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import {
	useDeleteManualMutation,
	useDownloadManualPdfMutation,
	useManualsList,
	usePublishManualMutation
} from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { SoftwareModalFrame } from '@/features/software-management/ui/SoftwareModalFrame'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button, { IconButton } from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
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

interface ManualsPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canPublish: boolean
	canDelete: boolean
	canDownload: boolean
}

const TYPE_OPTIONS = MANUAL_TYPES.map(value => ({ value, label: MANUAL_TYPE_LABELS[value] }))
const FORMAT_OPTIONS = MANUAL_FORMATS.map(value => ({
	value,
	label: MANUAL_FORMAT_LABELS[value]
}))
const STATUS_OPTIONS = MANUAL_STATUSES.map(value => ({
	value,
	label: MANUAL_STATUS_LABELS[value]
}))

export function ManualsPanel({
	canCreate,
	canUpdate,
	canPublish,
	canDelete,
	canDownload
}: ManualsPanelProps) {
	const navigate = useNavigate()
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [manualType, setManualType] = useState('')
	const [format, setFormat] = useState('')
	const [status, setStatus] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [viewTarget, setViewTarget] = useState<ManualDto | null>(null)
	const [publishTarget, setPublishTarget] = useState<ManualDto | null>(null)
	const [publishStatus, setPublishStatus] = useState<ManualStatus>('PUBLISHED')
	const [publishError, setPublishError] = useState<string | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<ManualDto | null>(null)
	const [downloadingId, setDownloadingId] = useState<string | null>(null)

	const viewDialogRef = useRef<ModalRef>(null)
	const publishDialogRef = useRef<ModalRef>(null)
	const deleteDialogRef = useRef<ModalRef>(null)

	const query = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			manualType: manualType || undefined,
			format: format || undefined,
			status: status || undefined
		}),
		[pageNumber, pageSize, debouncedSearch, manualType, format, status]
	)

	const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
		useManualsList(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const publishMutation = usePublishManualMutation()
	const deleteMutation = useDeleteManualMutation()
	const downloadMutation = useDownloadManualPdfMutation()

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0

	const openViewModal = (item: ManualDto) => {
		setViewTarget(item)
		viewDialogRef.current?.handleOpen()
	}

	const closeViewModal = () => {
		setViewTarget(null)
		viewDialogRef.current?.handleClose()
	}

	const openPublishModal = (item: ManualDto) => {
		setPublishTarget(item)
		setPublishStatus(item.status === 'PUBLISHED' ? 'ARCHIVED' : 'PUBLISHED')
		setPublishError(null)
		publishDialogRef.current?.handleOpen()
	}

	const closePublishModal = () => {
		setPublishTarget(null)
		setPublishError(null)
		publishDialogRef.current?.handleClose()
	}

	const openDeleteModal = (item: ManualDto) => {
		setDeleteTarget(item)
		deleteDialogRef.current?.handleOpen()
	}

	const closeDeleteModal = () => {
		setDeleteTarget(null)
		deleteDialogRef.current?.handleClose()
	}

	const handleDownloadPdf = async (item: ManualDto) => {
		setDownloadingId(item.id)
		try {
			await downloadMutation.mutateAsync({
				id: item.id,
				fallbackName: item.slug || item.title
			})
		} catch {
			// Notificado por la mutación
		} finally {
			setDownloadingId(null)
		}
	}

	const handlePublishSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!publishTarget) return
		setPublishError(null)
		try {
			await publishMutation.mutateAsync({
				id: publishTarget.id,
				status: publishStatus,
				manual: publishTarget
			})
			closePublishModal()
		} catch (error) {
			setPublishError(
				error instanceof Error ? error.message : 'No se pudo actualizar el estado.'
			)
		}
	}

	const handleConfirmDelete = async () => {
		if (!deleteTarget) return
		try {
			await deleteMutation.mutateAsync(deleteTarget.id)
			closeDeleteModal()
		} catch {
			// Error notificado por EventManager
		}
	}

	const hasActiveFilters = Boolean(search || manualType || format || status)

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Typography variant="h2" color="azul" className="text-lg">
								Manuales y Procedimientos
							</Typography>
							<Badge variant="outline" size="sm">
								{total} registrados
							</Badge>
						</div>
						<Typography variant="p" option="small" color="gris">
							Documentación técnica en Markdown, PDF adjunto o híbrido con control de
							publicación y versiones.
						</Typography>
					</div>

					{canCreate && (
						<Button
							type="button"
							color="blue"
							buttonSize="medium"
							size="content"
							text="Nuevo manual"
							onClick={() => navigate('/form/manual/add')}
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
					<CompactInput
						label="Buscar manual"
						placeholder="Título, slug o resumen..."
						value={search}
						onChange={val => {
							setSearch(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Tipo"
						value={manualType}
						options={TYPE_OPTIONS}
						allLabel="Todos los tipos"
						onValueChange={val => {
							setManualType(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Formato"
						value={format}
						options={FORMAT_OPTIONS}
						allLabel="Todos los formatos"
						onValueChange={val => {
							setFormat(val)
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
									setManualType('')
									setFormat('')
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
					<AlertTitle as="h3">No se pudieron cargar los manuales</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>Ocurrió un error al consultar la base de conocimiento.</span>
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
								<TableHead size="xxLarge">Título / Versión</TableHead>
								<TableHead size="medium">Tipo</TableHead>
								<TableHead size="medium">Formato</TableHead>
								<TableHead size="small">Estado</TableHead>
								<TableHead size="small">Actualización</TableHead>
								<TableHead size="large" stickyRight className="text-right">
									Acciones
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({ length: 5 }).map((_, index) => (
									<TableRow key={`man-skeleton-${index}`}>
										<TableCell size="auto" colSpan={6}>
											<div className="bg-muted h-4 w-full animate-pulse rounded" />
										</TableCell>
									</TableRow>
								))
							) : isError ? (
								<TableCellError />
							) : rows.length === 0 ? (
								<TableCellEmpty />
							) : (
								rows.map(item => {
									const hasPdf = hasManualPdf(item)
									return (
										<TableRow key={item.id}>
											<TableCell size="xxLarge" className="whitespace-normal py-1.5">
												<div className="flex flex-wrap items-center gap-1.5">
													<span className="font-semibold">
														{item.title}
													</span>
													<Badge variant="outline" size="sm">
														v{item.documentVersion || '1.0'}
													</Badge>
												</div>
												<div className="text-muted-foreground text-xs">
													{item.summary || item.slug}
												</div>
											</TableCell>
											<TableCell size="medium">
												{MANUAL_TYPE_LABELS[item.manualType] ??
													item.manualType}
											</TableCell>
											<TableCell size="medium">
												<div className="flex flex-wrap items-center gap-1.5">
													<span>
														{MANUAL_FORMAT_LABELS[item.format] ??
															item.format}
													</span>
													{hasPdf && (
														<Badge variant="info-soft" size="sm">
															PDF
														</Badge>
													)}
												</div>
											</TableCell>
											<TableCell size="small">
												<Badge
													variant={
														MANUAL_STATUS_BADGE_VARIANT[item.status] ??
														'neutral'
													}
													size="sm"
												>
													{MANUAL_STATUS_LABELS[item.status] ??
														item.status}
												</Badge>
											</TableCell>
											<TableCell size="small" className="text-xs">
												{formatIsoDate(item.updatedAt ?? item.createdAt)}
											</TableCell>
											<TableCell
												size="large"
												align="right"
												stickyRight
												className="pe-2"
											>
												<div className="flex flex-wrap items-center justify-end gap-1">
													<IconButton
														label={`Ver ${item.title}`}
														size="sm"
														color="ghost"
														onClick={() => openViewModal(item)}
														className="text-foreground hover:bg-muted border-transparent"
														icon={
															<Icon
																name="eye"
																className="h-4 w-4"
															/>
														}
													/>
													{canDownload && hasPdf && (
														<IconButton
															label={`Descargar PDF de ${item.title}`}
															size="sm"
															color="ghost"
															disabled={downloadingId === item.id}
															onClick={() => {
																void handleDownloadPdf(item)
															}}
															className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
															icon={
																<Icon
																	name="download"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
													{canPublish && (
														<IconButton
															label={`Publicar o cambiar estado de ${item.title}`}
															size="sm"
															color="ghost"
															onClick={() => openPublishModal(item)}
															className="border-transparent text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
															icon={
																<Icon
																	name="checkCircle2"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
													{canUpdate && (
														<IconButton
															label={`Editar ${item.title}`}
															size="sm"
															color="ghost"
															onClick={() =>
																navigate(
																	`/form/manual/edit/${encodeURIComponent(item.id)}`,
																	{ state: { manual: item } }
																)
															}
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
															label={`Eliminar ${item.title}`}
															size="sm"
															color="ghost"
															onClick={() => openDeleteModal(item)}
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
										</TableRow>
									)
								})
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

			<Dialog
				ref={viewDialogRef}
				open={Boolean(viewTarget)}
				onOpenChange={open => {
					if (!open) setViewTarget(null)
				}}
				size="xl"
				ariaLabel={viewTarget ? `Detalle de ${viewTarget.title}` : 'Detalle de manual'}
			>
				{viewTarget && (
					<>
						<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
							<div className="space-y-1">
								<Typography variant="h3" color="white">
									{viewTarget.title}
								</Typography>
								<p className="text-xs text-white/80">
									{MANUAL_TYPE_LABELS[viewTarget.manualType]} ·{' '}
									{MANUAL_FORMAT_LABELS[viewTarget.format]} · v
									{viewTarget.documentVersion}
								</p>
							</div>
							<button
								type="button"
								aria-label="Cerrar lectura de manual"
								onClick={closeViewModal}
								className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
							>
								<Icon name="x" aria-hidden="true" className="h-4 w-4" />
							</button>
						</div>
						<div className="space-y-4 p-5">
							{viewTarget.summary && (
								<p className="text-muted-foreground text-sm">{viewTarget.summary}</p>
							)}
							{viewTarget.content ? (
								<pre className="bg-muted/50 border-border max-h-96 overflow-y-auto rounded-lg border p-4 font-sans text-sm whitespace-pre-wrap">
									{viewTarget.content}
								</pre>
							) : (
								<p className="text-muted-foreground text-xs italic">
									Este manual no contiene texto Markdown; consulta el documento PDF
									adjunto.
								</p>
							)}
							<div className="border-border flex flex-wrap justify-end gap-2 border-t pt-4">
								{canDownload && hasManualPdf(viewTarget) && (
									<Button
										type="button"
										color="blue"
										buttonSize="medium"
										size="content"
										text="Descargar PDF"
										onClick={() => {
											void handleDownloadPdf(viewTarget)
										}}
										icon={
											<Icon
												name="download"
												aria-hidden="true"
												className="h-4 w-4"
											/>
										}
									/>
								)}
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
				dialogRef={publishDialogRef}
				open={Boolean(publishTarget)}
				onOpenChange={open => {
					if (!open) setPublishTarget(null)
				}}
				size="md"
				title="Cambiar estado de publicación"
				subtitle={publishTarget?.title}
				formError={publishError}
				isSubmitting={publishMutation.isPending}
				submitText="Actualizar estado"
				onSubmit={handlePublishSubmit}
				onClose={closePublishModal}
			>
				<SoftwareSelectField
					inModal
					label="Estado del manual"
					value={publishStatus}
					options={STATUS_OPTIONS}
					onValueChange={val => setPublishStatus(val as ManualStatus)}
				/>
			</SoftwareModalFrame>

			<Dialog
				ref={deleteDialogRef}
				open={Boolean(deleteTarget)}
				onOpenChange={open => {
					if (!open) setDeleteTarget(null)
				}}
				size="sm"
				ariaLabel="Confirmar eliminación de manual"
			>
				<ConfirmationModal
					title="Eliminar manual"
					description={
						deleteTarget
							? `¿Seguro que deseas eliminar el manual "${deleteTarget.title}"?`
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
