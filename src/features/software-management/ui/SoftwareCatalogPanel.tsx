import { useMemo, useRef, useState } from 'react'
import { useGetAllOperatingSystemFamily } from '@/entities/devices/features/operatingSystem/operatingSystemFamily/infra/hook/useGetAllOperatingSystem'
import {
	SOFTWARE_APPROVAL_LABELS,
	SOFTWARE_APPROVAL_STATUSES,
	SOFTWARE_LICENSE_MODEL_LABELS,
	SOFTWARE_LICENSE_MODELS,
	SOFTWARE_TYPE_LABELS,
	SOFTWARE_TYPES,
	type SoftwareDto
} from '@/entities/software/domain/software.types'
import {
	useDeleteSoftwareMutation,
	useSoftwareList
} from '@/entities/software/infra/useSoftwareQueries'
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
import { SoftwareCatalogFormModal } from './SoftwareCatalogFormModal'
import { SoftwareCatalogTable } from './SoftwareCatalogTable'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareCatalogPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canDelete: boolean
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
	const [editingItem, setEditingItem] = useState<SoftwareDto | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<SoftwareDto | null>(null)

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

	const openCreateModal = () => {
		setEditingItem(null)
		setIsFormOpen(true)
	}

	const openEditModal = (item: SoftwareDto) => {
		setEditingItem(item)
		setIsFormOpen(true)
	}

	const closeFormModal = () => {
		setIsFormOpen(false)
		setEditingItem(null)
	}

	const openDeleteModal = (item: SoftwareDto) => {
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

			<SoftwareCatalogTable
				rows={rows}
				osFamilyNameById={osFamilyNameById}
				isLoading={isLoading}
				isError={isError}
				isRefreshing={isRefreshing}
				isStaleData={isStaleData}
				canUpdate={canUpdate}
				canDelete={canDelete}
				onEdit={openEditModal}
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

			{isFormOpen && (
				<SoftwareCatalogFormModal
					key={editingItem?.id ?? 'new'}
					open={isFormOpen}
					editingItem={editingItem}
					osFamilies={osFamilies}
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
