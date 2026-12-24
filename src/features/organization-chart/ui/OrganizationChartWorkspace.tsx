import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { Eye } from 'lucide-react'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { cn } from '@/shared/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { buildOrgTree, type OrgTreeNode } from '../model/buildOrgTree'
import {
	sortCargosByHierarchy,
	sortEmployeesByCargoHierarchy
} from '../model/cargoHierarchy'
import { OrgTreePanel } from './OrgTreePanel'

const DetailsEmployeeModal = lazy(() =>
	import('@/entities/employee/employee/infra/ui/DetailsEmployeeModal').then(m => ({
		default: m.DetailsEmployeeModal
	}))
)

const DEFAULT_PAGE_SIZE = 25
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

export function OrganizationChartWorkspace() {
	const { hasPermission } = usePermissionCheck()
	const canEditUnidad = hasPermission(PERMISSIONS.UNIDADES.UPDATE)
	const canReadEmployees = hasPermission(PERMISSIONS.EMPLOYEES.READ_LIST)

	const [searchTerm, setSearchTerm] = useState('')
	const [onlyActiveUnits, setOnlyActiveUnits] = useState(true)
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [manualExpandedIds, setManualExpandedIds] = useState<Set<string> | null>(null)
	const [selectedCargoId, setSelectedCargoId] = useState<string>('')
	const [onlyActiveEmployees, setOnlyActiveEmployees] = useState(true)
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

	const {
		data: unidadesResponse,
		isLoading: isLoadingTree,
		isError: isErrorTree,
		refetch: refetchTree
	} = useGetAllUnidad({
		pageNumber: 1,
		pageSize: 1000,
		orderBy: 'level',
		orderType: OrderTypes.ASC
	})

	const tree = useMemo(
		() =>
			buildOrgTree(unidadesResponse?.data ?? [], {
				searchTerm,
				onlyActive: onlyActiveUnits
			}),
		[unidadesResponse?.data, searchTerm, onlyActiveUnits]
	)

	const selectedUnit = useMemo(() => {
		if (selectedId && tree.nodeById.has(selectedId)) {
			return tree.nodeById.get(selectedId) ?? null
		}
		return tree.roots[0] ?? null
	}, [selectedId, tree.nodeById, tree.roots])

	const baseExpandedIds = useMemo(() => {
		if (manualExpandedIds !== null) return manualExpandedIds
		return new Set(tree.roots.map(root => root.id))
	}, [manualExpandedIds, tree.roots])

	const effectiveExpandedIds = useMemo(() => {
		if (!searchTerm.trim()) return baseExpandedIds
		return new Set([...baseExpandedIds, ...tree.autoExpandIds])
	}, [baseExpandedIds, tree.autoExpandIds, searchTerm])

	const handleToggleExpand = useCallback(
		(id: string) => {
			setManualExpandedIds(prev => {
				const next = new Set(prev ?? tree.roots.map(root => root.id))
				if (next.has(id)) {
					next.delete(id)
				} else {
					next.add(id)
				}
				return next
			})
		},
		[tree.roots]
	)

	const handleExpandAll = useCallback(() => {
		const expandable = Array.from(tree.nodeById.values())
			.filter(node => node.children.length > 0)
			.map(node => node.id)
		setManualExpandedIds(new Set(expandable))
	}, [tree.nodeById])

	const handleCollapseAll = useCallback(() => {
		setManualExpandedIds(new Set())
	}, [])

	const handleSelectUnit = useCallback((node: OrgTreeNode) => {
		setSelectedId(node.id)
		setSelectedCargoId('')
		setPageNumber(1)
	}, [])

	const activeCargoFilter = useMemo(() => {
		if (!selectedCargoId || !selectedUnit) return ''
		return selectedUnit.cargos.some(c => c.id === selectedCargoId) ? selectedCargoId : ''
	}, [selectedCargoId, selectedUnit])

	const employeeQuery = useMemo(
		() => ({
			unidadId: selectedUnit?.id,
			cargoId: activeCargoFilter || undefined,
			isStillWorking: onlyActiveEmployees ? true : undefined,
			pageNumber,
			pageSize,
			orderBy: 'name',
			orderType: OrderTypes.ASC
		}),
		[selectedUnit?.id, activeCargoFilter, onlyActiveEmployees, pageNumber, pageSize]
	)

	const {
		data: employeesResponse,
		isLoading: isLoadingEmployees,
		isFetching: isFetchingEmployees,
		isError: isErrorEmployees,
		refetch: refetchEmployees
	} = useGetAllEmployees(employeeQuery, {
		enabled: Boolean(selectedUnit && canReadEmployees)
	})

	const {
		selectedDevice: selectedEmployee,
		dialogRef,
		handleViewDetails,
		handleCloseModal
	} = useTableGenericDeviceBody<EmployeeDto>()

	const employees = useMemo(
		() => sortEmployeesByCargoHierarchy(employeesResponse?.data ?? []),
		[employeesResponse?.data]
	)
	const sortedUnitCargos = useMemo(
		() => sortCargosByHierarchy(selectedUnit?.cargos ?? []),
		[selectedUnit?.cargos]
	)
	const totalEmployees = employeesResponse?.info?.total ?? 0
	const totalPages = employeesResponse?.info?.totalPage ?? 1

	return (
		<div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
			<OrgTreePanel
				roots={tree.roots}
				totalUnits={tree.totalUnits}
				activeUnits={tree.activeUnits}
				selectedId={selectedUnit?.id ?? null}
				expandedIds={effectiveExpandedIds}
				searchTerm={searchTerm}
				onlyActive={onlyActiveUnits}
				isLoading={isLoadingTree}
				isError={isErrorTree}
				onSearchChange={setSearchTerm}
				onOnlyActiveChange={setOnlyActiveUnits}
				onToggleExpand={handleToggleExpand}
				onExpandAll={handleExpandAll}
				onCollapseAll={handleCollapseAll}
				onSelectNode={handleSelectUnit}
				onRetry={() => {
					void refetchTree()
				}}
			/>

			<section aria-label="Detalle de unidad organizacional" className="min-w-0 space-y-4">
				{!selectedUnit ? (
					<DetailsBoxWrapper className="min-h-64 items-center justify-center py-12 text-center">
						<Icon
							name="building"
							aria-hidden="true"
							className="text-muted-foreground h-10 w-10 opacity-60"
						/>
						<div className="max-w-md space-y-1">
							<h2 className="text-foreground text-base font-semibold">
								{isLoadingTree
									? 'Cargando organigrama...'
									: 'Selecciona una unidad organizacional'}
							</h2>
							<p className="text-muted-foreground text-xs">
								Explora la jerarquía de unidades para visualizar sus áreas
								dependientes, cargos asociados y personal asignado.
							</p>
						</div>
					</DetailsBoxWrapper>
				) : (
					<>
						<DetailsBoxWrapper data-tour="org-unit-detail" className="gap-3 p-4">
							<div className="flex flex-wrap items-start justify-between gap-3">
								<div className="min-w-0 space-y-1.5">
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="info-soft" size="sm">
											{selectedUnit.levelLabel}
										</Badge>
										<Badge
											variant={
												selectedUnit.isUnitActive
													? 'success-soft'
													: 'danger-soft'
											}
											size="sm"
										>
											{selectedUnit.isUnitActive ? 'Activa' : 'Inactiva'}
										</Badge>
										{selectedUnit.codigoInterno && (
											<Badge variant="outline" size="sm" className="font-mono">
												Código: {selectedUnit.codigoInterno}
											</Badge>
										)}
										{selectedUnit.centroDeCosto && (
											<Badge variant="neutral" size="sm" className="font-mono">
												CC: {selectedUnit.centroDeCosto}
											</Badge>
										)}
									</div>
									<h2 className="text-foreground text-lg font-bold">
										{selectedUnit.name}
									</h2>
									{selectedUnit.fullChainLevels.length > 0 && (
										<p className="text-muted-foreground text-xs">
											{selectedUnit.fullChainLevels.join(' → ')}
										</p>
									)}
								</div>

								<div className="flex flex-wrap items-center gap-2">
									{canEditUnidad && (
										<LinkAsButton
											to={`/form/unidad/edit/${selectedUnit.id}`}
											text="Editar unidad"
											color="blanco"
											buttonSize="small"
											icon={
												<Icon
													name="edit"
													aria-hidden="true"
													className="h-3.5 w-3.5"
												/>
											}
										/>
									)}
								</div>
							</div>

							{selectedUnit.cargos.length > 0 && (
								<div className="border-border/60 space-y-2 border-t pt-3">
									<div className="flex items-center justify-between gap-2">
										<span className="text-muted-foreground text-xs font-medium">
											Cargos asociados ({selectedUnit.cargos.length})
											{canReadEmployees && ' · Haz clic para filtrar personal'}
										</span>
										{activeCargoFilter && (
											<Button
												type="button"
												color="gray"
												size="content"
												buttonSize="small"
												text="Todos los cargos"
												onClick={() => {
													setSelectedCargoId('')
													setPageNumber(1)
												}}
											/>
										)}
									</div>
									<div className="flex flex-wrap gap-1.5">
										{sortedUnitCargos.map(cargo => {
											const isCargoSelected = activeCargoFilter === cargo.id
											return (
												<button
													key={cargo.id}
													type="button"
													aria-pressed={isCargoSelected}
													disabled={!canReadEmployees}
													onClick={() => {
														setSelectedCargoId(prev =>
															prev === cargo.id ? '' : cargo.id
														)
														setPageNumber(1)
													}}
													className={cn(
														'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-default',
														isCargoSelected
															? 'border-azul bg-azul text-white dark:border-azul-500 dark:bg-azul-600'
															: 'border-border bg-muted/50 text-foreground hover:bg-muted'
													)}
												>
													{cargo.name}
												</button>
											)
										})}
									</div>
								</div>
							)}
						</DetailsBoxWrapper>

						{selectedUnit.children.length > 0 && (
							<DetailsBoxWrapper className="gap-3 p-4">
								<div className="flex items-center justify-between gap-2">
									<h3 className="text-foreground text-sm font-semibold">
										Unidades dependientes directas ({selectedUnit.children.length})
									</h3>
								</div>
								<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
									{selectedUnit.children.map(child => (
										<button
											key={child.id}
											type="button"
											onClick={() => {
												handleSelectUnit(child)
												setManualExpandedIds(prev => {
													const next = new Set(
														prev ?? tree.roots.map(root => root.id)
													)
													next.add(selectedUnit.id)
													return next
												})
											}}
											className="border-border/70 bg-background/70 hover:border-azul/60 hover:bg-azul/5 focus-visible:ring-azul-500 flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
										>
											<div className="flex w-full items-center justify-between gap-2">
												<Badge variant="info-soft" size="sm">
													{child.levelLabel}
												</Badge>
												{child.descendantCount > 0 && (
													<span className="text-muted-foreground font-mono text-[11px]">
														+{child.descendantCount} sub.
													</span>
												)}
											</div>
											<span className="text-foreground line-clamp-2 text-xs font-semibold">
												{child.name}
											</span>
											<div className="text-muted-foreground flex flex-wrap gap-x-2 text-[11px]">
												{child.codigoInterno && (
													<span className="font-mono">
														{child.codigoInterno}
													</span>
												)}
												{child.cargos.length > 0 && (
													<span>{child.cargos.length} cargos</span>
												)}
											</div>
										</button>
									))}
								</div>
							</DetailsBoxWrapper>
						)}

						{canReadEmployees && (
							<DetailsBoxWrapper data-tour="org-employees" className="gap-3 p-4">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="flex items-center gap-2">
										<Icon
											name="users"
											aria-hidden="true"
											className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
										/>
										<h3 className="text-foreground text-sm font-semibold">
											Personal asignado
										</h3>
										<Badge variant="secondary" size="sm" className="font-mono">
											{isLoadingEmployees ? '...' : totalEmployees}
										</Badge>
									</div>

									<label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs">
										<input
											type="checkbox"
											checked={onlyActiveEmployees}
											onChange={event => {
												setOnlyActiveEmployees(event.target.checked)
												setPageNumber(1)
											}}
											className="accent-azul h-3.5 w-3.5 cursor-pointer rounded"
										/>
										<span>Solo empleados activos</span>
									</label>
								</div>

								{isErrorEmployees ? (
									<Alert variant="destructive">
										<Icon
											name="alertCircle"
											aria-hidden="true"
											className="h-4 w-4"
										/>
										<AlertTitle as="h4">
											Error al consultar empleados
										</AlertTitle>
										<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
											<span>
												No se pudo cargar el personal de esta unidad.
											</span>
											<Button
												type="button"
												color="blancoRed"
												size="content"
												buttonSize="small"
												text="Reintentar"
												onClick={() => {
													void refetchEmployees()
												}}
											/>
										</AlertDescription>
									</Alert>
								) : isLoadingEmployees ? (
									<div
										className="space-y-2"
										aria-label="Cargando empleados de la unidad"
									>
										{Array.from({ length: 4 }).map((_, index) => (
											<div
												key={index}
												className="bg-muted h-12 animate-pulse rounded-lg"
											/>
										))}
									</div>
								) : employees.length === 0 ? (
									<p className="text-muted-foreground py-6 text-center text-xs">
										No hay empleados asignados directamente a{' '}
										<strong className="text-foreground">
											{selectedUnit.name}
										</strong>
										{activeCargoFilter ? ' con ese cargo.' : '.'}
									</p>
								) : (
									<>
										{isFetchingEmployees && (
											<div
												className="text-muted-foreground text-right text-[11px]"
												aria-live="polite"
											>
												Actualizando...
											</div>
										)}
										<ul className="divide-border/60 divide-y">
											{employees.map(emp => {
												const fullName = `${emp.name} ${emp.lastName}`.trim()
												return (
													<li
														key={emp.id}
														className="hover:bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
													>
														<div className="min-w-0 flex-1 space-y-0.5">
															<div className="flex flex-wrap items-center gap-2">
																<span className="text-foreground text-sm font-semibold">
																	{fullName || emp.userName}
																</span>
																<span className="text-muted-foreground font-mono text-xs">
																	@{emp.userName}
																</span>
																{!emp.isStillWorking && (
																	<Badge
																		variant="danger-soft"
																		size="sm"
																	>
																		Egresado
																	</Badge>
																)}
															</div>
															<div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
																{emp.cargo?.name && (
																	<span>{emp.cargo.name}</span>
																)}
																{emp.location?.name && (
																	<span>{emp.location.name}</span>
																)}
																{emp.email && (
																	<span>{emp.email}</span>
																)}
															</div>
														</div>

														<Button
															type="button"
															color="blanco"
															size="content"
															buttonSize="small"
															text="Ver detalle"
															aria-label={`Ver detalle de ${fullName || emp.userName}`}
															icon={
																<Eye
																	className="h-4 w-4"
																	aria-hidden="true"
																/>
															}
															onClick={() => handleViewDetails(emp)}
														/>
													</li>
												)
											})}
										</ul>

										{totalPages > 1 && (
											<PaginationBar
												registerOptions={PAGE_SIZE_OPTIONS}
												totalPages={totalPages}
												total={totalEmployees}
												currentPage={pageNumber}
												pageSize={pageSize}
												handlePageClick={({ selected }) =>
													setPageNumber(selected + 1)
												}
												handlePageSize={nextSize => {
													setPageSize(nextSize)
													setPageNumber(1)
												}}
											/>
										)}
									</>
								)}
							</DetailsBoxWrapper>
						)}
					</>
				)}
			</section>

			<Dialog ref={dialogRef}>
				{selectedEmployee && (
					<Suspense fallback={null}>
						<DetailsEmployeeModal
							employee={selectedEmployee}
							onClose={handleCloseModal}
						/>
					</Suspense>
				)}
			</Dialog>
		</div>
	)
}
