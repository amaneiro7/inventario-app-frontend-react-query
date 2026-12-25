import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
	MANUAL_FORMAT_LABELS,
	MANUAL_FORMATS,
	MANUAL_STATUS_LABELS,
	MANUAL_STATUSES,
	MANUAL_TYPE_LABELS,
	MANUAL_TYPES,
	type ManualDto
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import {
	useDeleteManualMutation,
	useDownloadManualPdfMutation,
	useManualsList
} from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import Typography from '@/shared/ui/Typography'
import { ManualPreviewModal } from './ManualPreviewModal'
import { ManualPublishModal } from './ManualPublishModal'
import { ManualsTable } from './ManualsTable'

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
	const [deleteTarget, setDeleteTarget] = useState<ManualDto | null>(null)
	const [downloadingId, setDownloadingId] = useState<string | null>(null)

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
	const deleteMutation = useDeleteManualMutation()
	const downloadMutation = useDownloadManualPdfMutation()

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0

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

			<ManualsTable
				rows={rows}
				isLoading={isLoading}
				isError={isError}
				isRefreshing={isRefreshing}
				isStaleData={isStaleData}
				canDownload={canDownload}
				canPublish={canPublish}
				canUpdate={canUpdate}
				canDelete={canDelete}
				downloadingId={downloadingId}
				onView={setViewTarget}
				onDownloadPdf={item => {
					void handleDownloadPdf(item)
				}}
				onPublish={setPublishTarget}
				onEdit={item =>
					navigate(`/form/manual/edit/${encodeURIComponent(item.id)}`, {
						state: { manual: item }
					})
				}
				onDelete={openDeleteModal}
			/>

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

			{viewTarget && (
				<ManualPreviewModal
					key={viewTarget.id}
					manual={viewTarget}
					canDownload={canDownload}
					onDownloadPdf={item => {
						void handleDownloadPdf(item)
					}}
					onClose={() => setViewTarget(null)}
				/>
			)}

			{publishTarget && (
				<ManualPublishModal
					key={publishTarget.id}
					manual={publishTarget}
					onClose={() => setPublishTarget(null)}
				/>
			)}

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
