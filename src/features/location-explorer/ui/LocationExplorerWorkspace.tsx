import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { Eye } from 'lucide-react'
import { GetDeviceIcon } from '@/entities/category/infra/ui/GetDeviceIcon'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { resolveDeviceStatusBadgeVariant } from '@/features/entity-detail/model/detailFormatters'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import {
	buildLocationTree,
	type LocationTreeNode,
	type LocationTreeNodeLevel
} from '../model/buildLocationTree'
import {
	useLocationExplorerDevices,
	useLocationTreeCatalog,
	type ExplorerCategoryScope
} from '../model/useLocationExplorerDevices'
import { LocationTreePanel } from './LocationTreePanel'

const DetailsModal = lazy(() =>
	import('@/entities/devices/devices/infra/ui/DeviceTable/DetailsModal').then(m => ({
		default: m.DetailsModal
	}))
)

const LEVEL_LABELS: Record<LocationTreeNodeLevel, string> = {
	administrativeRegion: 'Región Administrativa',
	region: 'Región',
	state: 'Estado',
	city: 'Ciudad',
	site: 'Sede / Sitio',
	location: 'Ubicación'
}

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
		<div className="grid grid-cols-1 gap-4 lg:grid-cols-[330px_minmax(0,1fr)]">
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
						<DetailsBoxWrapper className="gap-3 p-4">
							<div className="flex flex-wrap items-start justify-between gap-3">
								<div className="min-w-0 space-y-1">
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="info-soft" size="sm">
											{LEVEL_LABELS[selectedNode.level]}
										</Badge>
										{selectedNode.typeOfSiteName && (
											<Badge variant="neutral" size="sm">
												{selectedNode.typeOfSiteName}
											</Badge>
										)}
										{selectedNode.subnet && (
											<Badge variant="outline" size="sm" className="font-mono">
												Subred: {selectedNode.subnet}
											</Badge>
										)}
									</div>
									<h2 className="text-foreground truncate text-lg font-bold">
										{selectedNode.label}
									</h2>
									{selectedNode.subtitle && (
										<p className="text-muted-foreground text-xs">
											{selectedNode.subtitle}
										</p>
									)}
								</div>

								<div className="flex flex-wrap items-center gap-2">
									<Badge variant="secondary" size="md" className="font-mono">
										{isLoadingDevices ? '...' : `${total} equipos`}
									</Badge>
									{canViewLocationDetail && selectedNode.level === 'location' && (
										<LinkAsButton
											to={`/location/${selectedNode.id}`}
											text="Ficha de ubicación"
											color="blanco"
											buttonSize="small"
											icon={
												<Icon
													name="mapPin"
													aria-hidden="true"
													className="h-3.5 w-3.5"
												/>
											}
										/>
									)}
								</div>
							</div>

							{selectedNode.level === 'site' && selectedNode.children.length > 1 && (
								<div className="border-border/60 flex flex-wrap items-center gap-1.5 border-t pt-2.5">
									<span className="text-muted-foreground mr-1 text-xs font-medium">
										Ubicaciones en esta sede:
									</span>
									{selectedNode.children.map(childLoc => (
										<Button
											key={childLoc.key}
											type="button"
											color="blanco"
											size="content"
											buttonSize="small"
											text={childLoc.label}
											onClick={() => handleSelectNode(childLoc)}
										/>
									))}
								</div>
							)}

							<div className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2">
								<FloatingSelect
									id="explorer-category-scope"
									label="Tipo de dispositivo"
									value={categoryScope}
									onChange={event => {
										setCategoryScope(
											event.target.value as ExplorerCategoryScope
										)
										setPageNumber(1)
									}}
								>
									<option value="computer">Equipos de computación</option>
									<option value="monitor">Monitores</option>
									<option value="printer">Impresoras</option>
									<option value="finantialPrinter">Impresoras financieras</option>
									<option value="parts">Partes y piezas</option>
									<option value="all">Todos los dispositivos</option>
								</FloatingSelect>

								<CompactInput
									id="explorer-hostname-search"
									type="search"
									label="Filtrar por hostname"
									placeholder="Ej. PC-CAJA-01..."
									value={hostnameSearch}
									onChange={value => {
										setHostnameSearch(value)
										setPageNumber(1)
									}}
								/>
							</div>
						</DetailsBoxWrapper>

						{isErrorDevices ? (
							<Alert variant="destructive">
								<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
								<AlertTitle as="h3">
									Error al consultar los equipos de {selectedNode.label}
								</AlertTitle>
								<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
									<span>
										No se pudo obtener el inventario para el nodo seleccionado.
									</span>
									<Button
										type="button"
										color="blancoRed"
										size="content"
										buttonSize="small"
										text="Reintentar"
										onClick={() => {
											void refetchDevices()
										}}
									/>
								</AlertDescription>
							</Alert>
						) : isLoadingDevices ? (
							<DetailsBoxWrapper className="gap-2 p-3" aria-label="Cargando equipos">
								{Array.from({ length: 6 }).map((_, index) => (
									<div
										key={index}
										className="bg-muted h-12 animate-pulse rounded-lg"
									/>
								))}
							</DetailsBoxWrapper>
						) : devices.length === 0 ? (
							<DetailsBoxWrapper className="py-10 text-center">
								<p className="text-muted-foreground text-sm">
									No se encontraron equipos registrados en{' '}
									<strong className="text-foreground">{selectedNode.label}</strong>{' '}
									con los filtros actuales.
								</p>
							</DetailsBoxWrapper>
						) : (
							<DetailsBoxWrapper className="gap-2 p-3">
								{isFetchingDevices && (
									<div
										className="text-muted-foreground text-right text-[11px]"
										aria-live="polite"
									>
										Actualizando...
									</div>
								)}
								<ul className="divide-border/60 divide-y">
									{devices.map(device => {
										const hostname =
											device.computer?.computerName ||
											device.serial ||
											device.activo ||
											'Sin hostname'
										const ip =
											device.computer?.ipAddress || device.printer?.ipAddress

										return (
											<li
												key={device.id}
												className="hover:bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-colors"
											>
												<div className="flex min-w-0 flex-1 items-start gap-2.5">
													<div className="text-azul dark:text-azul-300 mt-0.5 shrink-0">
														<GetDeviceIcon
															categoryName={device.category?.name ?? ''}
														/>
													</div>
													<div className="min-w-0 space-y-0.5">
														<div className="flex flex-wrap items-center gap-2">
															<span className="text-foreground font-mono text-sm font-semibold">
																{hostname}
															</span>
															<Badge
																variant={resolveDeviceStatusBadgeVariant(
																	device.statusId
																)}
																size="sm"
															>
																{device.status?.name ?? 'Sin estatus'}
															</Badge>
														</div>
														<div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
															{device.serial && (
																<span className="font-mono">
																	Serial: {device.serial}
																</span>
															)}
															{ip && (
																<span className="font-mono">
																	IP: {ip}
																</span>
															)}
															{device.employee?.userName && (
																<span>
																	Usuario: {device.employee.userName}
																</span>
															)}
															{selectedNode.level !== 'location' &&
																device.location?.name && (
																	<span>
																		Ubicación:{' '}
																		{device.location.name}
																	</span>
																)}
														</div>
													</div>
												</div>

												<div className="shrink-0">
													<Button
														type="button"
														color="blanco"
														size="content"
														buttonSize="small"
														text="Ver detalle"
														aria-label={`Ver detalle de ${hostname}`}
														icon={
															<Eye
																className="h-4 w-4"
																aria-hidden="true"
															/>
														}
														onClick={() => handleViewDetails(device)}
													/>
												</div>
											</li>
										)
									})}
								</ul>
							</DetailsBoxWrapper>
						)}

						{!isMultiLocationSite && !isLoadingDevices && !isErrorDevices && total > 0 && (
							<PaginationBar
								registerOptions={PAGE_SIZE_OPTIONS}
								totalPages={totalPages}
								total={total}
								currentPage={pageNumber}
								pageSize={pageSize}
								handlePageClick={({ selected }) => setPageNumber(selected + 1)}
								handlePageSize={nextSize => {
									setPageSize(nextSize)
									setPageNumber(1)
								}}
							/>
						)}
					</>
				)}
			</section>

			<Dialog ref={dialogRef}>
				{selectedDevice && (
					<Suspense fallback={null}>
						<DetailsModal device={selectedDevice} onCLose={handleCloseModal} />
					</Suspense>
				)}
			</Dialog>
		</div>
	)
}
