import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { ResizableSplitLayout } from '@/shared/ui/Layout/ResizableSplitLayout'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { buildOrgTree, type OrgTreeNode } from '../model/buildOrgTree'
import {
	sortCargosByHierarchy,
	sortEmployeesByCargoHierarchy
} from '../model/cargoHierarchy'
import { OrgChildUnitsSection } from './OrgChildUnitsSection'
import { OrgTreePanel } from './OrgTreePanel'
import { OrgUnitEmployeesSection } from './OrgUnitEmployeesSection'
import { OrgUnitHeaderCard } from './OrgUnitHeaderCard'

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

	const handleSelectChildUnit = useCallback(
		(child: OrgTreeNode) => {
			handleSelectUnit(child)
			if (!selectedUnit) return
			setManualExpandedIds(prev => {
				const next = new Set(prev ?? tree.roots.map(root => root.id))
				next.add(selectedUnit.id)
				return next
			})
		},
		[handleSelectUnit, selectedUnit, tree.roots]
	)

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
		<>
			<ResizableSplitLayout
				storageKey="org-chart-tree-width-v1"
				defaultLeftWidth={340}
				minLeftWidth={260}
				maxLeftWidth={680}
				separatorLabel="Redimensionar panel de estructura organizacional"
				left={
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
				}
				right={
					<section
						aria-label="Detalle de unidad organizacional"
						className="min-w-0 space-y-4"
					>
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
								<OrgUnitHeaderCard
									selectedUnit={selectedUnit}
									sortedUnitCargos={sortedUnitCargos}
									activeCargoFilter={activeCargoFilter}
									canEditUnidad={canEditUnidad}
									canReadEmployees={canReadEmployees}
									onSelectCargo={cargoId => {
										setSelectedCargoId(prev =>
											prev === cargoId ? '' : cargoId
										)
										setPageNumber(1)
									}}
									onClearCargoFilter={() => {
										setSelectedCargoId('')
										setPageNumber(1)
									}}
								/>

								<OrgChildUnitsSection
									childUnits={selectedUnit.children}
									onSelectChildUnit={handleSelectChildUnit}
								/>

								{canReadEmployees && (
									<OrgUnitEmployeesSection
										unitName={selectedUnit.name}
										hasCargoFilter={Boolean(activeCargoFilter)}
										employees={employees}
										totalEmployees={totalEmployees}
										totalPages={totalPages}
										pageNumber={pageNumber}
										pageSize={pageSize}
										pageSizeOptions={PAGE_SIZE_OPTIONS}
										onlyActiveEmployees={onlyActiveEmployees}
										isLoading={isLoadingEmployees}
										isFetching={isFetchingEmployees}
										isError={isErrorEmployees}
										onToggleOnlyActive={checked => {
											setOnlyActiveEmployees(checked)
											setPageNumber(1)
										}}
										onRetry={() => {
											void refetchEmployees()
										}}
										onViewDetails={handleViewDetails}
										onPageChange={setPageNumber}
										onPageSizeChange={nextSize => {
											setPageSize(nextSize)
											setPageNumber(1)
										}}
									/>
								)}
							</>
						)}
					</section>
				}
			/>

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
		</>
	)
}
