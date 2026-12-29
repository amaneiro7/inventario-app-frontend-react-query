import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { ResizableSplitLayout } from '@/shared/ui/Layout/ResizableSplitLayout'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { buildLocationTree, type LocationTreeNode } from '../model/buildLocationTree'
import {
	useLocationExplorerDevices,
	useLocationTreeCatalog,
	type ExplorerCategoryScope
} from '../model/useLocationExplorerDevices'
import { LocationDevicesList } from './LocationDevicesList'
import { LocationNodeHeaderCard } from './LocationNodeHeaderCard'
import { LocationTreePanel } from './LocationTreePanel'

const DetailsModal = lazy(() =>
	import('@/entities/devices/devices/infra/ui/DeviceTable/DetailsModal').then(m => ({
		default: m.DetailsModal
	}))
)

const DEFAULT_PAGE_SIZE = 25
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

export function LocationExplorerWorkspace() {
	const { hasPermission } = usePermissionCheck()
	const canViewLocationDetail = hasPermission(PERMISSIONS.LOCATIONS.READ)

	const [treeSearch, setTreeSearch] = useState('')
	const [typeOfSiteId, setTypeOfSiteId] = useState('')
	const [selectedKey, setSelectedKey] = useState<string | null>(null)
	const [manualExpandedKeys, setManualExpandedKeys] = useState<Set<string> | null>(null)
	const [categoryScope, setCategoryScope] = useState<ExplorerCategoryScope>('computer')
	const [hostnameSearch, setHostnameSearch] = useState('')
	const [debouncedHostnameSearch] = useDebounce(hostnameSearch, 300)
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

	const {
		data: locationsResponse,
		isLoading: isLoadingTree,
		isError: isErrorTree,
		refetch: refetchTree
	} = useLocationTreeCatalog()

	const tree = useMemo(
		() =>
			buildLocationTree(locationsResponse?.data ?? [], {
				searchTerm: treeSearch,
				typeOfSiteId
			}),
		[locationsResponse?.data, treeSearch, typeOfSiteId]
	)

	// Si la ubicación seleccionada ya no existe tras filtrar, limpiamos selección
	const selectedNode = useMemo(
		() => (selectedKey ? (tree.nodeByKey.get(selectedKey) ?? null) : null),
		[selectedKey, tree.nodeByKey]
	)

	const baseExpandedKeys = useMemo(() => {
		if (manualExpandedKeys !== null) return manualExpandedKeys
		return new Set(tree.roots.map(root => root.key))
	}, [manualExpandedKeys, tree.roots])

	const effectiveExpandedKeys = useMemo(() => {
		if (!treeSearch.trim()) return baseExpandedKeys
		return new Set([...baseExpandedKeys, ...tree.autoExpandKeys])
	}, [baseExpandedKeys, tree.autoExpandKeys, treeSearch])

	const handleToggleExpand = useCallback(
		(key: string) => {
			setManualExpandedKeys(prev => {
				const next = new Set(prev ?? tree.roots.map(root => root.key))
				if (next.has(key)) {
					next.delete(key)
				} else {
					next.add(key)
				}
				return next
			})
		},
		[tree.roots]
	)

	const handleExpandAll = useCallback(() => {
		const allExpandable = Array.from(tree.nodeByKey.values())
			.filter(node => node.children.length > 0)
			.map(node => node.key)
		setManualExpandedKeys(new Set(allExpandable))
	}, [tree.nodeByKey])

	const handleCollapseAll = useCallback(() => {
		setManualExpandedKeys(new Set())
	}, [])

	const handleSelectNode = useCallback((node: LocationTreeNode) => {
		setSelectedKey(node.key)
		setPageNumber(1)
	}, [])

	const {
		devices,
		total,
		totalPages,
		isMultiLocationSite,
		isLoading: isLoadingDevices,
		isFetching: isFetchingDevices,
		isError: isErrorDevices,
		refetch: refetchDevices
	} = useLocationExplorerDevices({
		selectedNode,
		categoryScope,
		typeOfSiteId,
		searchHostname: debouncedHostnameSearch,
		pageNumber,
		pageSize
	})

	const { selectedDevice, dialogRef, handleViewDetails, handleCloseModal } =
		useTableGenericDeviceBody<DeviceDto>()

	return (
		<>
			<ResizableSplitLayout
				storageKey="location-explorer-tree-width-v1"
				defaultLeftWidth={330}
				minLeftWidth={260}
				maxLeftWidth={680}
				separatorLabel="Redimensionar panel de jerarquía de ubicaciones"
				left={
					<LocationTreePanel
						roots={tree.roots}
						totalLocations={tree.totalLocations}
						selectedKey={selectedNode?.key ?? null}
						expandedKeys={effectiveExpandedKeys}
						searchTerm={treeSearch}
						typeOfSiteId={typeOfSiteId}
						isLoading={isLoadingTree}
						isError={isErrorTree}
						onSearchChange={value => {
							setTreeSearch(value)
						}}
						onTypeOfSiteChange={value => {
							setTypeOfSiteId(value)
							setPageNumber(1)
						}}
						onToggleExpand={handleToggleExpand}
						onExpandAll={handleExpandAll}
						onCollapseAll={handleCollapseAll}
						onSelectNode={handleSelectNode}
						onRetry={() => {
							void refetchTree()
						}}
					/>
				}
				right={
					<section
						data-tour="location-devices"
						aria-label="Equipos de la ubicación seleccionada"
						className="min-w-0 space-y-4"
					>
				{!selectedNode ? (
					<DetailsBoxWrapper className="min-h-64 items-center justify-center py-12 text-center">
						<Icon
							name="server"
							aria-hidden="true"
							className="text-muted-foreground h-10 w-10 opacity-60"
						/>
						<div className="max-w-md space-y-1">
							<h2 className="text-foreground text-base font-semibold">
								Selecciona una ubicación en el árbol
							</h2>
							<p className="text-muted-foreground text-xs">
								Navega por Región Administrativa, Estado, Ciudad, Sede o Ubicación
								para listar los equipos y acceder rápidamente a su detalle.
							</p>
						</div>
					</DetailsBoxWrapper>
				) : (
					<>
						<LocationNodeHeaderCard
							selectedNode={selectedNode}
							totalDevices={total}
							isLoadingDevices={isLoadingDevices}
							canViewLocationDetail={canViewLocationDetail}
							categoryScope={categoryScope}
							hostnameSearch={hostnameSearch}
							onSelectChildLocation={handleSelectNode}
							onCategoryScopeChange={scope => {
								setCategoryScope(scope)
								setPageNumber(1)
							}}
							onHostnameSearchChange={value => {
								setHostnameSearch(value)
								setPageNumber(1)
							}}
						/>

						<LocationDevicesList
							selectedNode={selectedNode}
							devices={devices}
							total={total}
							totalPages={totalPages}
							pageNumber={pageNumber}
							pageSize={pageSize}
							pageSizeOptions={PAGE_SIZE_OPTIONS}
							isMultiLocationSite={isMultiLocationSite}
							isLoading={isLoadingDevices}
							isFetching={isFetchingDevices}
							isError={isErrorDevices}
							onRetry={() => {
								void refetchDevices()
							}}
							onViewDetails={handleViewDetails}
							onPageChange={setPageNumber}
							onPageSizeChange={nextSize => {
								setPageSize(nextSize)
								setPageNumber(1)
							}}
						/>
					</>
				)}
			</section>
				}
			/>

			<Dialog ref={dialogRef}>
				{selectedDevice && (
					<Suspense fallback={null}>
						<DetailsModal device={selectedDevice} onCLose={handleCloseModal} />
					</Suspense>
				)}
			</Dialog>
		</>
	)
}
