import { lazy, memo, Suspense, useMemo } from 'react'
import { useGetAllComputerDevices } from '@/entities/devices/devices/infra/hook/useGetAllComputerDevices'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { DeviceComputerFilter } from '@/entities/devices/devices/application/computerFilter/DeviceComputerFilter'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { useTableSelection } from '@/shared/lib/hooks/useTableSelection'
import { DeviceBulkActionsBar } from '@/features/device-bulk-actions/ui/DeviceBulkActionsBar'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { LoadingComputerRow } from './LoadingComputerRow'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

const COMPUTER_TABLE_DEFAULT_WIDTHS = {
	employeeId: 120,
	locationId: 210,
	ipAddress: 120,
	serial: 140,
	categoryId: 120,
	brandId: 112,
	modelId: 210,
	computerName: 140,
	operatingSystemId: 150,
	observation: 160
} as const

const Table = lazy(() => import('@/shared/ui/Table/Table').then(m => ({ default: m.Table })))
const TableBody = lazy(() =>
	import('@/shared/ui/Table/TableBody').then(m => ({ default: m.TableBody }))
)
const TableHead = lazy(() =>
	import('@/shared/ui/Table/TableHead').then(m => ({ default: m.TableHead }))
)
const TableHeader = lazy(() =>
	import('@/shared/ui/Table/TableHeader').then(m => ({ default: m.TableHeader }))
)
const TablePageWrapper = lazy(() =>
	import('@/shared/ui/Table/TablePageWrapper').then(m => ({ default: m.TablePageWrapper }))
)
const TableRow = lazy(() =>
	import('@/shared/ui/Table/TableRow').then(m => ({ default: m.TableRow }))
)

const TabsNav = lazy(() => import('@/shared/ui/Tabs/TabsNav').then(m => ({ default: m.TabsNav })))
const PaginationBar = lazy(() =>
	import('@/shared/ui/Pagination/PaginationBar').then(m => ({ default: m.PaginationBar }))
)

const TypeOfSiteTabNav = lazy(() =>
	import('@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav').then(m => ({
		default: m.TypeOfSiteTabNav
	}))
)
const TableDeviceComputer = lazy(() =>
	import('@/entities/devices/devices/infra/ui/DeviceTable/TableDeviceComputer').then(m => ({
		default: m.TableDeviceComputer
	}))
)
const TableGenericDeviceBody = lazy(() =>
	import('@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceBody').then(m => ({
		default: m.TableGenericDeviceBody
	}))
)

interface TableWrapperProps {
	query: DeviceBaseFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const TableWrapper = memo(
	({ query, handleSort, handleChange, handlePageSize, handlePageClick }: TableWrapperProps) => {
		const { devices, isError, isLoading } = useGetAllComputerDevices({ query })
		const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
			useTableGenericDeviceBody<DeviceDto>()

		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'computer-table-column-widths-v1',
			defaultWidths: COMPUTER_TABLE_DEFAULT_WIDTHS
		})

		const {
			selectedItems,
			selectedCount,
			allOnPageSelected,
			someOnPageSelected,
			isSelected,
			toggleItem,
			toggleAllOnPage,
			clearSelection
		} = useTableSelection<DeviceDto>(devices?.data ?? [])

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? DeviceComputerFilter.defaultPageSize
			}).map((_, index) => <LoadingComputerRow key={`loader-${index}`} />)
		}, [query.pageSize])

		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						total={devices?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={DeviceComputerFilter.defaultPageSize}
						actions={
							<TableResetWidthsButton
								visible={hasCustomWidths}
								onReset={resetAllWidths}
							/>
						}
					>
						<TypeOfSiteTabNav handleChange={handleChange} value={query.typeOfSiteId} />
					</TabsNav>
					<div className="w-full overflow-x-auto rounded-e-lg rounded-b-lg">
						<Table resizable>
							<TableHeader>
								<TableRow>
									<TableHead
										aria-colindex={1}
										isTab
										size="xxSmall"
										width={44}
										className="px-2 text-center"
									>
										<input
											type="checkbox"
											ref={el => {
												if (el) {
													el.indeterminate = someOnPageSelected && !allOnPageSelected
												}
											}}
											aria-label="Seleccionar todos los equipos de esta página"
											checked={allOnPageSelected}
											disabled={!devices?.data?.length}
											onChange={toggleAllOnPage}
											className="accent-naranja-500 h-4 w-4 cursor-pointer rounded align-middle disabled:cursor-not-allowed disabled:opacity-50"
										/>
									</TableHead>
									<TableHead
										aria-colindex={2}
										isTab
										{...getResizeProps('employeeId', 'Usuario')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="employeeId"
										size="small"
									>
										Usuario
									</TableHead>
									<TableHead
										aria-colindex={3}
										isTab
										{...getResizeProps('locationId', 'Ubicación')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="locationId"
										size="xLarge"
										className="hidden xl:table-cell"
									>
										Ubicación
									</TableHead>
									<TableHead
										aria-colindex={4}
										isTab
										{...getResizeProps('ipAddress', 'Dirección IP')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="ipAddress"
										size="small"
									>
										Dirección IP
									</TableHead>
									<TableHead
										aria-colindex={5}
										className="hidden md:table-cell"
										isTab
										{...getResizeProps('serial', 'Serial')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="serial"
										size="small"
									>
										Serial
									</TableHead>
									<TableHead
										aria-colindex={6}
										isTab
										{...getResizeProps('categoryId', 'Categoría')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="categoryId"
										size="small"
										className="1xl:table-cell hidden"
									>
										Categoria
									</TableHead>
									<TableHead
										aria-colindex={7}
										isTab
										{...getResizeProps('brandId', 'Marca')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="brandId"
										size="small"
										className="hidden lg:table-cell"
									>
										Marca
									</TableHead>
									<TableHead
										aria-colindex={8}
										className="hidden sm:table-cell"
										isTab
										{...getResizeProps('modelId', 'Modelo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="modelId"
										size="xLarge"
									>
										Modelo
									</TableHead>
									<TableHead
										aria-colindex={9}
										isTab
										{...getResizeProps('computerName', 'Nombre de Equipo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="computerName"
										size="small"
										className="hidden lg:table-cell"
									>
										Nombre de Equipo
									</TableHead>
									<TableHead
										aria-colindex={10}
										isTab
										{...getResizeProps('operatingSystemId', 'Sistema Operativo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="operatingSystemId"
										size="medium"
										className="hidden 2xl:table-cell"
									>
										Sistema Operativo
									</TableHead>
									<TableHead
										aria-colindex={11}
										isTab
										{...getResizeProps('observation', 'Observaciones')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="observation"
										size="medium"
										className="3xl:table-cell hidden"
									>
										Observaciones
									</TableHead>
									<TableHead aria-colindex={12} isTab size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{
										<TableGenericDeviceBody
											dialogRef={dialogRef}
											handleCloseModal={handleCloseModal}
											selectedDevice={selectedDevice}
											isError={isError}
											devices={devices?.data}
										>
											{devices !== undefined && (
												<Suspense fallback={SkeletonFallback}>
													<TableDeviceComputer
														handleViewDetails={handleViewDetails}
														devices={devices.data}
														isSelected={isSelected}
														onToggleSelect={toggleItem}
													/>
												</Suspense>
											)}
										</TableGenericDeviceBody>
									}
								</>
							</TableBody>
						</Table>
					</div>
				</TablePageWrapper>
				{devices && !isLoading && !isError && (
					<PaginationBar
						registerOptions={DeviceComputerFilter.pageSizeOptions}
						totalPages={devices?.info?.totalPage}
						total={devices?.info?.total}
						currentPage={devices?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
				<DeviceBulkActionsBar
					selectedCount={selectedCount}
					selectedDevices={selectedItems}
					onClearSelection={clearSelection}
				/>
			</>
		)
	},
	(prevProps, nextProps) => prevProps.query === nextProps.query
)

TableWrapper.displayName = 'TableWrapper'
