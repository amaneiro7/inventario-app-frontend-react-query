import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import {
	buildAssignPayload,
	formatIsoDate,
	resolveAvailableSeatsLabel,
	SOFTWARE_ASSIGNMENT_BADGE_VARIANT,
	SOFTWARE_ASSIGNMENT_STATUS_LABELS,
	SOFTWARE_ASSIGNMENT_STATUSES,
	type SoftwareAssignmentDto,
	type SoftwareAssignmentFormValues,
	validateAssignmentForm
} from '@/entities/software/domain/software.types'
import {
	useAssignSoftwareMutation,
	useSoftwareAssignmentsList,
	useSoftwareLicensesList,
	useSoftwareList,
	useUnassignSoftwareMutation
} from '@/entities/software/infra/useSoftwareQueries'
import { buildDetailPath } from '@/features/entity-detail/model/detailFormatters'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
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

interface SoftwareAssignmentsPanelProps {
	canAssign: boolean
	canUnassign: boolean
}

const INITIAL_ASSIGN_FORM: SoftwareAssignmentFormValues = {
	softwareId: '',
	softwareLicenseId: '',
	deviceId: '',
	employeeId: '',
	installedVersion: '',
	notes: ''
}

const ASSIGNMENT_STATUS_OPTIONS = SOFTWARE_ASSIGNMENT_STATUSES.map(value => ({
	value,
	label: SOFTWARE_ASSIGNMENT_STATUS_LABELS[value]
}))

const UNASSIGN_STATUS_OPTIONS = [
	{ value: 'UNINSTALLED', label: 'Desinstalado' },
	{ value: 'REVOKED', label: 'Revocado' }
]

function resolveEmployeeLabel(assignment: SoftwareAssignmentDto): string | null {
	if (!assignment.employee) return assignment.employeeId ?? null
	const full = [assignment.employee.name, assignment.employee.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()
	return full || assignment.employee.userName || assignment.employee.id
}

export function SoftwareAssignmentsPanel({
	canAssign,
	canUnassign
}: SoftwareAssignmentsPanelProps) {
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [softwareIdFilter, setSoftwareIdFilter] = useState('')
	const [statusFilter, setStatusFilter] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [isAssignOpen, setIsAssignOpen] = useState(false)
	const [assignForm, setAssignForm] = useState<SoftwareAssignmentFormValues>(INITIAL_ASSIGN_FORM)
	const [assignError, setAssignError] = useState<string | null>(null)

	const [unassignTarget, setUnassignTarget] = useState<SoftwareAssignmentDto | null>(null)
	const [unassignStatus, setUnassignStatus] = useState<'UNINSTALLED' | 'REVOKED'>('UNINSTALLED')
	const [unassignNotes, setUnassignNotes] = useState('')
	const [unassignError, setUnassignError] = useState<string | null>(null)

	const assignDialogRef = useRef<ModalRef>(null)
	const unassignDialogRef = useRef<ModalRef>(null)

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
		useSoftwareAssignmentsList(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const { data: catalogData } = useSoftwareList({ pageSize: 100 })
	const { data: licensesData } = useSoftwareLicensesList({ pageSize: 100, status: 'ACTIVE' })
	const assignMutation = useAssignSoftwareMutation()
	const unassignMutation = useUnassignSoftwareMutation()

	const softwareOptions = useMemo(
		() =>
			(catalogData?.data ?? [])
				.filter(sw => sw.isActive !== false)
				.map(sw => ({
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

	const filteredLicenseOptions = useMemo(
		() =>
			(licensesData?.data ?? [])
				.filter(lic => !assignForm.softwareId || lic.softwareId === assignForm.softwareId)
				.map(lic => ({
					value: lic.id,
					label: `${lic.contractCode || 'Sin contrato'} (${resolveAvailableSeatsLabel(lic)})`
				})),
		[licensesData, assignForm.softwareId]
	)

	const rows = data?.data ?? []
	const total = data?.info?.total ?? 0
	const totalPages = data?.info?.totalPage ?? 0

	const openAssignModal = () => {
		setAssignForm({
			...INITIAL_ASSIGN_FORM,
			softwareId: softwareOptions[0]?.value ?? ''
		})
		setAssignError(null)
		setIsAssignOpen(true)
		assignDialogRef.current?.handleOpen()
	}

	const closeAssignModal = () => {
		setIsAssignOpen(false)
		setAssignError(null)
		assignDialogRef.current?.handleClose()
	}

	const openUnassignModal = (item: SoftwareAssignmentDto) => {
		setUnassignTarget(item)
		setUnassignStatus('UNINSTALLED')
		setUnassignNotes('')
		setUnassignError(null)
		unassignDialogRef.current?.handleOpen()
	}

	const closeUnassignModal = () => {
		setUnassignTarget(null)
		setUnassignError(null)
		unassignDialogRef.current?.handleClose()
	}

	const handleAssignSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const validationError = validateAssignmentForm(assignForm)
		if (validationError) {
			setAssignError(validationError)
			return
		}
		setAssignError(null)
		try {
			await assignMutation.mutateAsync(buildAssignPayload(assignForm))
			closeAssignModal()
		} catch (error) {
			setAssignError(
				error instanceof Error ? error.message : 'No se pudo asignar el software.'
			)
		}
	}

	const handleUnassignSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!unassignTarget) return
		setUnassignError(null)
		try {
			await unassignMutation.mutateAsync({
				id: unassignTarget.id,
				payload: {
					status: unassignStatus,
					notes: unassignNotes.trim() || undefined
				}
			})
			closeUnassignModal()
		} catch (error) {
			setUnassignError(
				error instanceof Error ? error.message : 'No se pudo finalizar la asignación.'
			)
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
						options={ASSIGNMENT_STATUS_OPTIONS}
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

			<TablePageWrapper>
				<TableScrollContainer
					isFetching={isRefreshing}
					isStaleData={isStaleData}
					className="border-border/70 bg-card rounded-xl border shadow-xs"
				>
					<Table className="w-full" isFetching={isStaleData}>
						<TableHeader>
							<TableRow>
								<TableHead size="large">Software / Licencia</TableHead>
								<TableHead size="large">Dispositivo</TableHead>
								<TableHead size="large">Empleado</TableHead>
								<TableHead size="small">Versión</TableHead>
								<TableHead size="small">Estado</TableHead>
								<TableHead size="medium">Fecha</TableHead>
								{canUnassign && (
									<TableHead size="small" stickyRight className="text-right">
										Acciones
									</TableHead>
								)}
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({ length: 5 }).map((_, index) => (
									<TableRow key={`asg-skeleton-${index}`}>
										<TableCell size="auto" colSpan={canUnassign ? 7 : 6}>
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
									const swName =
										item.software?.name ??
										softwareNameById.get(item.softwareId) ??
										item.softwareId
									const empLabel = resolveEmployeeLabel(item)
									return (
										<TableRow key={item.id}>
											<TableCell size="large" className="whitespace-normal py-1.5">
												<div className="font-semibold">{swName}</div>
												<div className="text-muted-foreground text-xs">
													{item.softwareLicense?.contractCode
														? `Contrato: ${item.softwareLicense.contractCode}`
														: 'Sin licencia vinculada'}
												</div>
											</TableCell>
											<TableCell size="large">
												{item.deviceId ? (
													<Link
														to={buildDetailPath('device', item.deviceId)}
														className="text-azul dark:text-azul-300 font-medium hover:underline"
													>
														{item.device?.serial ||
															item.device?.activo ||
															item.deviceId}
													</Link>
												) : (
													<span className="text-muted-foreground">—</span>
												)}
											</TableCell>
											<TableCell size="large">
												{item.employeeId ? (
													<Link
														to={buildDetailPath(
															'employee',
															item.employeeId
														)}
														className="text-azul dark:text-azul-300 font-medium hover:underline"
													>
														{empLabel}
													</Link>
												) : (
													<span className="text-muted-foreground">—</span>
												)}
											</TableCell>
											<TableCell size="small" className="font-mono text-xs">
												{item.installedVersion || '—'}
											</TableCell>
											<TableCell size="small">
												<Badge
													variant={
														SOFTWARE_ASSIGNMENT_BADGE_VARIANT[
															item.status
														] ?? 'neutral'
													}
													size="sm"
												>
													{SOFTWARE_ASSIGNMENT_STATUS_LABELS[
														item.status
													] ?? item.status}
												</Badge>
											</TableCell>
											<TableCell size="medium" className="text-xs">
												{formatIsoDate(item.assignedAt ?? item.createdAt)}
											</TableCell>
											{canUnassign && (
												<TableCell size="small" align="right" stickyRight className="pe-2">
													{item.status === 'INSTALLED' ? (
														<Button
															type="button"
															color="blancoRed"
															buttonSize="small"
															size="content"
															text="Desasignar"
															onClick={() => openUnassignModal(item)}
														/>
													) : (
														<span className="text-muted-foreground text-xs">
															Finalizada
														</span>
													)}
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

			<SoftwareModalFrame
				dialogRef={assignDialogRef}
				open={isAssignOpen}
				onOpenChange={setIsAssignOpen}
				title="Asignar Software"
				subtitle="Vincula una aplicación (y su licencia opcional) a un equipo o empleado."
				formError={assignError}
				isSubmitting={assignMutation.isPending}
				submitText="Confirmar asignación"
				onSubmit={handleAssignSubmit}
				onClose={closeAssignModal}
			>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<SoftwareSelectField
						inModal
						label="Software *"
						value={assignForm.softwareId}
						options={softwareOptions}
						placeholder="Selecciona un software..."
						onValueChange={val =>
							setAssignForm(prev => ({
								...prev,
								softwareId: val,
								softwareLicenseId: ''
							}))
						}
					/>
					<SoftwareSelectField
						inModal
						label="Licencia activa (opcional)"
						value={assignForm.softwareLicenseId}
						options={filteredLicenseOptions}
						allLabel="Sin licencia específica"
						onValueChange={val =>
							setAssignForm(prev => ({ ...prev, softwareLicenseId: val }))
						}
					/>
				</div>

				{isAssignOpen && (
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<DeviceCombobox
							name="deviceId"
							value={assignForm.deviceId}
							handleChange={(_name, value) =>
								setAssignForm(prev => ({ ...prev, deviceId: String(value ?? '') }))
							}
						/>
						<EmployeeCombobox
							name="employeeId"
							label="Empleado (opcional)"
							value={assignForm.employeeId}
							handleChange={(_name, value) =>
								setAssignForm(prev => ({
									...prev,
									employeeId: String(value ?? '')
								}))
							}
						/>
					</div>
				)}

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<CompactInput
						label="Versión instalada (opcional)"
						value={assignForm.installedVersion}
						onChange={val =>
							setAssignForm(prev => ({ ...prev, installedVersion: val }))
						}
						placeholder="Ej. 24.8.2"
					/>
				</div>

				<CompactTextarea
					label="Notas (opcional)"
					value={assignForm.notes}
					onChange={val => setAssignForm(prev => ({ ...prev, notes: val }))}
					placeholder="Ticket relacionado, detalles de instalación o autorización..."
				/>
			</SoftwareModalFrame>

			<SoftwareModalFrame
				dialogRef={unassignDialogRef}
				open={Boolean(unassignTarget)}
				onOpenChange={open => {
					if (!open) setUnassignTarget(null)
				}}
				size="md"
				title="Desasignar / Revocar Software"
				subtitle={
					unassignTarget
						? `Software: ${unassignTarget.software?.name ?? unassignTarget.softwareId}`
						: undefined
				}
				formError={unassignError}
				isSubmitting={unassignMutation.isPending}
				submitText="Confirmar baja"
				onSubmit={handleUnassignSubmit}
				onClose={closeUnassignModal}
			>
				<SoftwareSelectField
					inModal
					label="Motivo de finalización"
					value={unassignStatus}
					options={UNASSIGN_STATUS_OPTIONS}
					onValueChange={val => setUnassignStatus(val as 'UNINSTALLED' | 'REVOKED')}
				/>
				<CompactTextarea
					label="Notas de cierre (opcional)"
					value={unassignNotes}
					onChange={setUnassignNotes}
					placeholder="Motivo de desinstalación o revocación de licencia..."
				/>
			</SoftwareModalFrame>
		</div>
	)
}
