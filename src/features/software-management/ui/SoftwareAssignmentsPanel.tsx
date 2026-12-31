import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import Typography from '@/shared/ui/Typography'
import {
	ASSIGNMENT_STATUS_OPTIONS,
	useSoftwareAssignmentsPanel
} from '../model/useSoftwareAssignmentsPanel'
import { SoftwareAssignmentsTable } from './SoftwareAssignmentsTable'
import { SoftwareAssignModal } from './SoftwareAssignModal'
import { SoftwareSelectField } from './SoftwareSelectField'
import { SoftwareUnassignModal } from './SoftwareUnassignModal'

interface SoftwareAssignmentsPanelProps {
	canAssign: boolean
	canUnassign: boolean
}

export function SoftwareAssignmentsPanel({
	canAssign,
	canUnassign
}: SoftwareAssignmentsPanelProps) {
	const {
		search,
		setSearch,
		softwareIdFilter,
		setSoftwareIdFilter,
		statusFilter,
		setStatusFilter,
		pageNumber,
		setPageNumber,
		pageSize,
		setPageSize,
		isAssignOpen,
		openAssignModal,
		closeAssignModal,
		unassignTarget,
		openUnassignModal,
		closeUnassignModal,
		rows,
		total,
		totalPages,
		licenses,
		isLoading,
		isError,
		isRefreshing,
		isStaleData,
		refetch,
		softwareOptions,
		softwareNameById,
		hasActiveFilters,
		clearFilters
	} = useSoftwareAssignmentsPanel()

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Typography variant="h2" color="azul" className="text-lg">
								Asignaciones e Instalaciones
							</Typography>
							<Badge variant="outline" size="sm">
								{total} registros
							</Badge>
						</div>
						<Typography variant="p" option="small" color="gris">
							Instalaciones y licencias vinculadas a equipos o empleados, con
							trazabilidad de desinstalación y revocación.
						</Typography>
					</div>

					{canAssign && (
						<Button
							type="button"
							color="blue"
							buttonSize="medium"
							size="content"
							text="Asignar software"
							onClick={openAssignModal}
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<CompactInput
						label="Buscar por versión o nota"
						placeholder="Ej. v24.8, serial..."
						value={search}
						onChange={setSearch}
					/>
					<SoftwareSelectField
						label="Software"
						value={softwareIdFilter}
						options={softwareOptions}
						allLabel="Todos los softwares"
						onValueChange={setSoftwareIdFilter}
					/>
					<SoftwareSelectField
						label="Estado"
						value={statusFilter}
						options={ASSIGNMENT_STATUS_OPTIONS}
						allLabel="Todos los estados"
						onValueChange={setStatusFilter}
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
					<AlertTitle as="h3">No se pudieron cargar las asignaciones</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>Ocurrió un error al consultar las asignaciones.</span>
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

			<SoftwareAssignmentsTable
				rows={rows}
				softwareNameById={softwareNameById}
				canUnassign={canUnassign}
				isLoading={isLoading}
				isError={isError}
				isRefreshing={isRefreshing}
				isStaleData={isStaleData}
				onUnassign={openUnassignModal}
			/>

			<PaginationBar
				total={total}
				currentPage={pageNumber}
				totalPages={totalPages}
				pageSize={pageSize}
				registerOptions={[10, 25, 50]}
				handlePageClick={({ selected }) => setPageNumber(selected + 1)}
				handlePageSize={setPageSize}
			/>

			{isAssignOpen && (
				<SoftwareAssignModal
					open={isAssignOpen}
					softwareOptions={softwareOptions}
					licenses={licenses}
					onClose={closeAssignModal}
				/>
			)}

			{unassignTarget && (
				<SoftwareUnassignModal
					key={unassignTarget.id}
					target={unassignTarget}
					onClose={closeUnassignModal}
				/>
			)}
		</div>
	)
}
