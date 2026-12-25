import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type SoftwareProfileDto } from '@/entities/software/domain/softwareProfile.types'
import {
	useDeleteSoftwareProfileMutation,
	useSoftwareProfilesList
} from '@/entities/software/infra/useSoftwareQueries'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import Typography from '@/shared/ui/Typography'
import { ApplySoftwareProfileModal } from './ApplySoftwareProfileModal'
import { SoftwareProfilesTable } from './SoftwareProfilesTable'
import { SoftwareSelectField } from './SoftwareSelectField'

interface SoftwareProfilesPanelProps {
	canCreate: boolean
	canUpdate: boolean
	canDelete: boolean
	canApply?: boolean
}

export function SoftwareProfilesPanel({
	canCreate,
	canUpdate,
	canDelete,
	canApply = false
}: SoftwareProfilesPanelProps) {
	const navigate = useNavigate()
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 300)
	const [scopeFilter, setScopeFilter] = useState<'' | 'base' | 'custom'>('')
	const [statusFilter, setStatusFilter] = useState<'' | 'active' | 'inactive'>('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [pendingDelete, setPendingDelete] = useState<SoftwareProfileDto | null>(null)
	const [applyTarget, setApplyTarget] = useState<SoftwareProfileDto | null>(null)

	const deleteDialogRef = useRef<ModalRef>(null)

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

	const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
		useSoftwareProfilesList(queryParams)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)

	const deleteMutation = useDeleteSoftwareProfileMutation()

	const handleConfirmDelete = async () => {
		if (!pendingDelete) return
		try {
			await deleteMutation.mutateAsync(pendingDelete.id)
			setPendingDelete(null)
		} catch {
			// Notificado por la mutación
		}
	}

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 1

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
							onClick={() => navigate('/form/software-profile/add')}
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

			<SoftwareProfilesTable
				rows={rows}
				isLoading={isLoading}
				isError={isError}
				isRefreshing={isRefreshing}
				isStaleData={isStaleData}
				canApply={canApply}
				canUpdate={canUpdate}
				canDelete={canDelete}
				onApply={setApplyTarget}
				onEdit={profile =>
					navigate(`/form/software-profile/edit/${encodeURIComponent(profile.id)}`, {
						state: { softwareProfile: profile }
					})
				}
				onDelete={setPendingDelete}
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
				<ApplySoftwareProfileModal
					key={applyTarget.id}
					profile={applyTarget}
					onClose={() => setApplyTarget(null)}
				/>
			)}
		</div>
	)
}
