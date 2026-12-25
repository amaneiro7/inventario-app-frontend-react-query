import { useMemo, useRef, useState } from 'react'
import {
	formatIsoDate,
	resolveAvailableSeatsLabel,
	SOFTWARE_LICENSE_BADGE_VARIANT,
	SOFTWARE_LICENSE_STATUS_LABELS,
	SOFTWARE_LICENSE_STATUSES,
	type SoftwareLicenseDto
} from '@/entities/software/domain/software.types'
import {
	useDeleteLicenseMutation,
	useSoftwareLicensesList,
	useSoftwareList
} from '@/entities/software/infra/useSoftwareQueries'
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
import { SoftwareLicenseFormModal } from './SoftwareLicenseFormModal'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareLicensesPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canDelete: boolean
}

const LICENSE_STATUS_OPTIONS = SOFTWARE_LICENSE_STATUSES.map(value => ({
	value,
	label: SOFTWARE_LICENSE_STATUS_LABELS[value]
}))

function maskLicenseKey(key?: string | null): string {
	if (!key) return '—'
	if (key.length <= 6) return '••••••'
	return `••••-••••-${key.slice(-4)}`
}

export function SoftwareLicensesPanel({
	canCreate,
	canUpdate,
	canDelete
}: SoftwareLicensesPanelProps) {
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [softwareIdFilter, setSoftwareIdFilter] = useState('')
	const [statusFilter, setStatusFilter] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)
	const [revealedKeyIds, setRevealedKeyIds] = useState<Record<string, boolean>>({})

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingItem, setEditingItem] = useState<SoftwareLicenseDto | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<SoftwareLicenseDto | null>(null)

	const deleteDialogRef = useRef<ModalRef>(null)

	const query = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			softwareId: softwareIdFilter || undefined,
			status: statusFilter || undefined
		}),
		[pageNumber, pageSize, debouncedSearch, softwareIdFilter, statusFilter]
	)

	const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
		useSoftwareLicensesList(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const { data: catalogData } = useSoftwareList({ pageSize: 100 })
	const deleteMutation = useDeleteLicenseMutation()

	const softwareOptions = useMemo(
		() =>
			(catalogData?.data ?? []).map(sw => ({
				value: sw.id,
				label: `${sw.name} (${sw.publisher})`
			})),
		[catalogData]
	)

	const softwareNameById = useMemo(() => {
		const map = new Map<string, string>()
		for (const sw of catalogData?.data ?? []) {
			map.set(sw.id, sw.name)
		}
		return map
	}, [catalogData])

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0
	const showActionsColumn = canUpdate || canDelete

	const openCreateModal = () => {
		setEditingItem(null)
		setIsFormOpen(true)
	}

	const openEditModal = (item: SoftwareLicenseDto) => {
		setEditingItem(item)
		setIsFormOpen(true)
	}

	const closeFormModal = () => {
		setIsFormOpen(false)
		setEditingItem(null)
	}

	const openDeleteModal = (item: SoftwareLicenseDto) => {
		setDeleteTarget(item)
		deleteDialogRef.current?.handleOpen()
	}

	const closeDeleteModal = () => {
		setDeleteTarget(null)
		deleteDialogRef.current?.handleClose()
	}

	const toggleKeyVisibility = (id: string) => {
		setRevealedKeyIds(prev => ({ ...prev, [id]: !prev[id] }))
	}

	const handleConfirmDelete = async () => {
		if (!deleteTarget) return
		try {
			await deleteMutation.mutateAsync(deleteTarget.id)
			closeDeleteModal()
		} catch {
			// Notificado globalmente por EventManager
		}
	}

	const hasActiveFilters = Boolean(search || softwareIdFilter || statusFilter)

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Typography variant="h2" color="azul" className="text-lg">
								Licencias de Software
							</Typography>
							<Badge variant="outline" size="sm">
								{total} registradas
							</Badge>
						</div>
						<Typography variant="p" option="small" color="gris">
							Control de contratos, claves de activación, puestos disponibles y fechas
							de vencimiento.
						</Typography>
					</div>

					{canCreate && (
						<Button
							type="button"
							color="blue"
							buttonSize="medium"
							size="content"
							text="Nueva licencia"
							onClick={openCreateModal}
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<CompactInput
						label="Buscar contrato o nota"
						placeholder="Ej. CTR-2026..."
						value={search}
						onChange={val => {
							setSearch(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Software"
						value={softwareIdFilter}
						options={softwareOptions}
						allLabel="Todos los softwares"
						onValueChange={val => {
							setSoftwareIdFilter(val)
							setPageNumber(1)
						}}
					/>
					<SoftwareSelectField
						label="Estado"
						value={statusFilter}
						options={LICENSE_STATUS_OPTIONS}
						allLabel="Todos los estados"
						onValueChange={val => {
							setStatusFilter(val)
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
									setSoftwareIdFilter('')
									setStatusFilter('')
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
					<AlertTitle as="h3">No se pudieron cargar las licencias</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>Ocurrió un error al consultar las licencias.</span>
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
								<TableHead size="large">Software</TableHead>
								<TableHead size="medium">Contrato</TableHead>
								<TableHead size="large">Clave de licencia</TableHead>
								<TableHead size="small">Puestos disp.</TableHead>
								<TableHead size="medium">Vigencia</TableHead>
								<TableHead size="small">Estado</TableHead>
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
									<TableRow key={`lic-skeleton-${index}`}>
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
								rows.map(lic => {
									const isRevealed = Boolean(revealedKeyIds[lic.id])
									const swName =
										lic.software?.name ??
										softwareNameById.get(lic.softwareId) ??
										lic.softwareId
									return (
										<TableRow key={lic.id}>
											<TableCell size="large" className="font-medium">
												{swName}
											</TableCell>
											<TableCell size="medium" className="font-mono text-xs">
												{lic.contractCode || '—'}
											</TableCell>
											<TableCell size="large">
												{lic.licenseKey ? (
													<div className="flex items-center gap-1.5 font-mono text-xs">
														<span>
															{isRevealed
																? lic.licenseKey
																: maskLicenseKey(lic.licenseKey)}
														</span>
														<IconButton
															label={
																isRevealed
																	? `Ocultar clave de ${swName}`
																	: `Mostrar clave de ${swName}`
															}
															size="sm"
															color="ghost"
															onClick={() => toggleKeyVisibility(lic.id)}
															className="h-6 w-6 border-transparent text-muted-foreground hover:text-foreground"
															icon={
																<Icon
																	name={isRevealed ? 'eyeOff' : 'eye'}
																	className="h-3.5 w-3.5"
																/>
															}
														/>
													</div>
												) : (
													<span className="text-muted-foreground">—</span>
												)}
											</TableCell>
											<TableCell size="small">
												{resolveAvailableSeatsLabel(lic)}
											</TableCell>
											<TableCell size="medium" className="text-xs">
												<div>Compra: {formatIsoDate(lic.purchaseDate)}</div>
												<div className="text-muted-foreground">
													Vence: {formatIsoDate(lic.expirationDate)}
												</div>
											</TableCell>
											<TableCell size="small">
												<Badge
													variant={
														SOFTWARE_LICENSE_BADGE_VARIANT[lic.status] ??
														'neutral'
													}
													size="sm"
												>
													{SOFTWARE_LICENSE_STATUS_LABELS[lic.status] ??
														lic.status}
												</Badge>
											</TableCell>
											{showActionsColumn && (
												<TableCell size="small" align="right" stickyRight className="pe-2">
													<div className="flex items-center justify-end gap-1">
														{canUpdate && (
															<IconButton
																label={`Editar licencia ${lic.contractCode || swName}`}
																size="sm"
																color="ghost"
																onClick={() => openEditModal(lic)}
																className="border-transparent text-azul hover:bg-azul/10 dark:text-azul-300"
																icon={<Icon name="edit" className="h-4 w-4" />}
															/>
														)}
														{canDelete && (
															<IconButton
																label={`Eliminar licencia ${lic.contractCode || swName}`}
																size="sm"
																color="ghost"
																onClick={() => openDeleteModal(lic)}
																className="border-transparent text-rojo hover:bg-rojo/10"
																icon={<Icon name="trash" className="h-4 w-4" />}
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

			{isFormOpen && (
				<SoftwareLicenseFormModal
					key={editingItem?.id ?? 'new'}
					open={isFormOpen}
					editingItem={editingItem}
					softwareOptions={softwareOptions}
					onClose={closeFormModal}
				/>
			)}

			<Dialog
				ref={deleteDialogRef}
				open={Boolean(deleteTarget)}
				onOpenChange={open => {
					if (!open) setDeleteTarget(null)
				}}
				size="sm"
				ariaLabel="Confirmar eliminación de licencia"
			>
				<ConfirmationModal
					title="Eliminar licencia"
					description={
						deleteTarget
							? `¿Seguro que deseas eliminar la licencia ${deleteTarget.contractCode || deleteTarget.id}?`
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
