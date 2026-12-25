import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
	KNOWN_ERROR_SEVERITIES,
	KNOWN_ERROR_SEVERITY_LABELS,
	KNOWN_ERROR_STATUS_LABELS,
	KNOWN_ERROR_STATUSES,
	type KnownErrorDto
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import {
	useDeleteKnownErrorMutation,
	useIncrementKnownErrorOccurrenceMutation,
	useKnownErrorsList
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
import { KnownErrorDetailModal } from './KnownErrorDetailModal'
import { KnownErrorsTable } from './KnownErrorsTable'
import { KnownErrorVerifyModal } from './KnownErrorVerifyModal'

interface KnownErrorsPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canVerify: boolean
	canDelete: boolean
}

const SEVERITY_OPTIONS = KNOWN_ERROR_SEVERITIES.map(value => ({
	value,
	label: KNOWN_ERROR_SEVERITY_LABELS[value]
}))

const STATUS_OPTIONS = KNOWN_ERROR_STATUSES.map(value => ({
	value,
	label: KNOWN_ERROR_STATUS_LABELS[value]
}))

export function KnownErrorsPanel({
	canCreate,
	canUpdate,
	canVerify,
	canDelete
}: KnownErrorsPanelProps) {
	const navigate = useNavigate()
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [severity, setSeverity] = useState('')
	const [status, setStatus] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [viewTarget, setViewTarget] = useState<KnownErrorDto | null>(null)
	const [verifyTarget, setVerifyTarget] = useState<KnownErrorDto | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<KnownErrorDto | null>(null)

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

	const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
		useKnownErrorsList(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const incrementMutation = useIncrementKnownErrorOccurrenceMutation()
	const deleteMutation = useDeleteKnownErrorMutation()

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0

	const openDeleteModal = (item: KnownErrorDto) => {
		setDeleteTarget(item)
		deleteDialogRef.current?.handleOpen()
	}

	const closeDeleteModal = () => {
		setDeleteTarget(null)
		deleteDialogRef.current?.handleClose()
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
							onClick={() => navigate('/form/known-error/add')}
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

			<KnownErrorsTable
				rows={rows}
				isLoading={isLoading}
				isError={isError}
				isRefreshing={isRefreshing}
				isStaleData={isStaleData}
				canUpdate={canUpdate}
				canVerify={canVerify}
				canDelete={canDelete}
				isIncrementingOccurrence={incrementMutation.isPending}
				onIncrementOccurrence={id => {
					void incrementMutation.mutateAsync(id)
				}}
				onView={setViewTarget}
				onVerify={setVerifyTarget}
				onEdit={item =>
					navigate(`/form/known-error/edit/${encodeURIComponent(item.id)}`, {
						state: { knownError: item }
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
				<KnownErrorDetailModal
					key={viewTarget.id}
					item={viewTarget}
					onClose={() => setViewTarget(null)}
				/>
			)}

			{verifyTarget && (
				<KnownErrorVerifyModal
					key={verifyTarget.id}
					item={verifyTarget}
					onClose={() => setVerifyTarget(null)}
				/>
			)}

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
