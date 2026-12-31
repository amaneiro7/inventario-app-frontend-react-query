import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import Typography from '@/shared/ui/Typography'
import { usePendingAntivirusPanel } from '../model/usePendingAntivirusPanel'

const LocationCombobox = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationComboBox').then(m => ({
		default: m.LocationCombobox
	}))
)

interface PendingAntivirusPanelProps {
	canAssign: boolean
}

export function PendingAntivirusPanel({ canAssign }: PendingAntivirusPanelProps) {
	const {
		search,
		setSearch,
		softwareIdFilter,
		setSoftwareIdFilter,
		locationIdFilter,
		setLocationIdFilter,
		effectiveTargetSoftwareId,
		setSelectedTargetSoftwareId,
		assigningDeviceId,
		page,
		setPage,
		pageSize,
		setPageSize,
		devices,
		availableTargetSoftware,
		total,
		totalPages,
		isLoading,
		isFetching,
		isError,
		refetch,
		hasActiveFilters,
		clearFilters,
		handleMarkInstalled
	} = usePendingAntivirusPanel()

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Typography variant="h2" color="azul" className="text-lg">
								Pendientes de Antivirus
							</Typography>
							<Badge variant="warning-soft" size="sm">
								{total} equipo(s)
							</Badge>
							{isFetching && !isLoading && (
								<Badge variant="info-soft" size="sm">
									Actualizando...
								</Badge>
							)}
						</div>
						<Typography
							variant="p"
							option="small"
							color="gray-600"
							className="dark:text-slate-400"
						>
							Equipos activos sin cobertura de antivirus registrada. Al marcar como
							instalado, el equipo sale de la lista y se cierra su alerta automática en
							To-Do.
						</Typography>
					</div>

					{canAssign && availableTargetSoftware.length > 0 && (
						<div className="w-full sm:w-72">
							<FloatingSelect
								id="pending-antivirus-target"
								label="Antivirus a instalar (1 clic)"
								value={effectiveTargetSoftwareId}
								onChange={event => setSelectedTargetSoftwareId(event.target.value)}
							>
								{availableTargetSoftware.map(sw => (
									<option key={sw.id} value={sw.id}>
										{sw.name} ({sw.publisher})
									</option>
								))}
							</FloatingSelect>
						</div>
					)}
				</div>

				<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
					<CompactInput
						id="pending-antivirus-search"
						type="search"
						label="Buscar equipo o usuario"
						placeholder="Serial, activo, hostname, IP o empleado..."
						value={search}
						onChange={setSearch}
					/>

					<FloatingSelect
						id="pending-antivirus-filter-software"
						label="Filtrar por antivirus"
						value={softwareIdFilter}
						onChange={event => setSoftwareIdFilter(event.target.value)}
					>
						<option value="">Todos los antivirus</option>
						{availableTargetSoftware.map(sw => (
							<option key={sw.id} value={sw.id}>
								{sw.name}
							</option>
						))}
					</FloatingSelect>

					<Suspense fallback={<InputFallback />}>
						<LocationCombobox
							name="locationId"
							method="search"
							value={locationIdFilter}
							handleChange={(_name, val) =>
								setLocationIdFilter(String(val ?? ''))
							}
						/>
					</Suspense>
				</div>

				{hasActiveFilters && (
					<div className="flex justify-end">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Limpiar filtros"
							onClick={clearFilters}
							icon={<Icon name="rotateCcw" className="h-3.5 w-3.5" aria-hidden />}
						/>
					</div>
				)}
			</DetailsBoxWrapper>

			{isError ? (
				<Alert variant="destructive">
					<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">Error al cargar equipos pendientes</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center gap-3">
						<span>No se pudo consultar la lista de equipos sin antivirus.</span>
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={() => void refetch()}
						/>
					</AlertDescription>
				</Alert>
			) : (
				<TablePageWrapper>
					<TableScrollContainer
						isFetching={isFetching}
						className="border-border/70 bg-card rounded-xl border shadow-xs"
					>
						<Table className="w-full">
							<TableHeader>
								<TableRow>
									<TableHead size="xLarge">Equipo / Red</TableHead>
									<TableHead size="medium">Serial / Activo</TableHead>
									<TableHead size="large">Ubicación</TableHead>
									<TableHead size="large">Responsable</TableHead>
									<TableHead
										size="auto"
										stickyRight
										className="text-right whitespace-nowrap"
									>
										Acción
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell
											size="auto"
											colSpan={5}
											className="text-muted-foreground py-8 text-center text-sm"
										>
											Cargando equipos pendientes...
										</TableCell>
									</TableRow>
								) : devices.length === 0 ? (
									<TableRow>
										<TableCell
											size="auto"
											colSpan={5}
											className="text-muted-foreground py-8 text-center text-sm"
										>
											No hay equipos pendientes de antivirus para los filtros
											seleccionados.
										</TableCell>
									</TableRow>
								) : (
									devices.map(device => {
										const isAssigningThis = assigningDeviceId === device.id
										return (
											<TableRow key={device.id}>
												<TableCell
													size="xLarge"
													className="py-1.5 whitespace-normal"
												>
													<div className="space-y-0.5">
														<Link
															to={`/device/${device.id}`}
															className="text-azul dark:text-azul-300 font-semibold hover:underline"
														>
															{device.computerName || device.serial}
														</Link>
														<p className="text-muted-foreground text-xs">
															{[
																device.categoryName,
																device.brandName,
																device.modelName
															]
																.filter(Boolean)
																.join(' · ')}
														</p>
														{device.ipAddress && (
															<p className="text-muted-foreground font-mono text-[11px]">
																IP: {device.ipAddress}
															</p>
														)}
													</div>
												</TableCell>
												<TableCell
													size="medium"
													className="py-1.5 whitespace-normal"
												>
													<div className="space-y-0.5 text-xs">
														<p className="font-mono font-medium">
															{device.serial}
														</p>
														{device.activo && (
															<p className="text-muted-foreground">
																Activo: {device.activo}
															</p>
														)}
													</div>
												</TableCell>
												<TableCell
													size="large"
													className="py-1.5 whitespace-normal"
												>
													<div className="space-y-0.5 text-xs">
														<p>{device.locationName ?? '—'}</p>
														{device.siteName && (
															<p className="text-muted-foreground">
																{device.siteName}
															</p>
														)}
													</div>
												</TableCell>
												<TableCell
													size="large"
													className="py-1.5 whitespace-normal"
												>
													<div className="space-y-0.5 text-xs">
														<p>{device.employeeName ?? 'Sin asignar'}</p>
														{device.employeeUserName && (
															<p className="text-muted-foreground font-mono">
																{device.employeeUserName}
															</p>
														)}
													</div>
												</TableCell>
												<TableCell
													size="auto"
													stickyRight
													className="text-right whitespace-nowrap"
												>
													{canAssign ? (
														<div className="flex justify-end">
															<Button
																type="button"
																color="green"
																size="content"
																buttonSize="small"
																className="whitespace-nowrap"
																title="Marcar Antivirus instalado"
																disabled={
																	!effectiveTargetSoftwareId ||
																	assigningDeviceId !== null
																}
																text={
																	isAssigningThis
																		? 'Marcando...'
																		: 'Marcar instalado'
																}
																onClick={() =>
																	void handleMarkInstalled(
																		device.id
																	)
																}
																icon={
																	<Icon
																		name="checkCircle2"
																		className="h-3.5 w-3.5 shrink-0"
																		aria-hidden
																	/>
																}
															/>
														</div>
													) : (
														<Badge variant="neutral" size="sm">
															Solo lectura
														</Badge>
													)}
												</TableCell>
											</TableRow>
										)
									})
								)}
							</TableBody>
						</Table>
					</TableScrollContainer>

					<PaginationBar
						total={total}
						currentPage={page}
						totalPages={totalPages}
						pageSize={pageSize}
						registerOptions={[10, 25, 50, 100]}
						handlePageClick={({ selected }) => setPage(selected + 1)}
						handlePageSize={setPageSize}
					/>
				</TablePageWrapper>
			)}
		</div>
	)
}
