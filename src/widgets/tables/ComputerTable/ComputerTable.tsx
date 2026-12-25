import { memo, useMemo } from 'react'
import { useGetAllComputerDevices } from '@/entities/devices/devices/infra/hook/useGetAllComputerDevices'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { DeviceComputerFilter } from '@/entities/devices/devices/application/computerFilter/DeviceComputerFilter'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { useTableSelection } from '@/shared/lib/hooks/useTableSelection'
import { DeviceBulkActionsBar } from '@/features/device-bulk-actions/ui/DeviceBulkActionsBar'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableColumnVisibilityMenu } from '@/shared/ui/Table/TableColumnVisibilityMenu'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { useTableColumnVisibility } from '@/shared/lib/hooks/useTableColumnVisibility'
import { downloadSelectedDevicesCsv } from '@/features/device-bulk-actions/model/exportSelectedDevicesCsv'
import { LoadingComputerRow } from './LoadingComputerRow'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

const COMPUTER_TABLE_COLUMNS = [
	{ id: 'employeeId', label: 'Usuario', alwaysVisible: true },
	{ id: 'locationId', label: 'Ubicación' },
	{ id: 'ipAddress', label: 'Dirección IP' },
	{ id: 'serial', label: 'Serial', alwaysVisible: true },
	{ id: 'categoryId', label: 'Categoría' },
	{ id: 'brandId', label: 'Marca' },
	{ id: 'modelId', label: 'Modelo' },
	{ id: 'computerName', label: 'Nombre de Equipo' },
	{ id: 'operatingSystemId', label: 'Sistema Operativo' },
	{ id: 'observation', label: 'Observaciones' }
] as const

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

import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'

import { TypeOfSiteTabNav } from '@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav'
import { TableDeviceComputer } from '@/entities/devices/devices/infra/ui/DeviceTable/TableDeviceComputer'
import { TableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceBody'

interface TableWrapperProps {
	query: DeviceBaseFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const TableWrapper = memo(
	({ query, handleSort, handleChange, handlePageSize, handlePageClick }: TableWrapperProps) => {
		const { devices, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllComputerDevices({ query })
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
			useTableGenericDeviceBody<DeviceDto>()

		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'computer-table-column-widths-v1',
			defaultWidths: COMPUTER_TABLE_DEFAULT_WIDTHS
		})
		const {
			columns: visibilityColumns,
			isColumnVisible,
			toggleColumn,
			resetColumns,
			hiddenCount
		} = useTableColumnVisibility({
			storageKey: 'computer-table-v1',
			columns: COMPUTER_TABLE_COLUMNS
		})

		const handleExportVisibleCsv = () => {
			downloadSelectedDevicesCsv(devices?.data ?? [], 'equipos-computacion')
		}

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
			}).map((_, index) => (
				<LoadingComputerRow key={`loader-${index}`} isColumnVisible={isColumnVisible} />
			))
		}, [query.pageSize, isColumnVisible])

		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={devices?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={DeviceComputerFilter.defaultPageSize}
						actions={
							<>
								<TableExportCsvButton
									disabled={!devices?.data?.length}
									onClick={handleExportVisibleCsv}
								/>
								<TableColumnVisibilityMenu
									columns={visibilityColumns}
									isColumnVisible={isColumnVisible}
									toggleColumn={toggleColumn}
									resetColumns={resetColumns}
									hiddenCount={hiddenCount}
								/>
								<TableResetWidthsButton
									visible={hasCustomWidths}
									onReset={resetAllWidths}
								/>
							</>
						}
					>
						<TypeOfSiteTabNav handleChange={handleChange} value={query.typeOfSiteId} />
					</TabsNav>
					<TableScrollContainer
						isFetching={isRefreshing}
						isStaleData={isStaleData}
						className="rounded-e-lg rounded-b-lg"
					>
						<Table resizable isFetching={isStaleData}>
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
									{isColumnVisible('employeeId') && (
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
									)}
									{isColumnVisible('locationId') && (
										<TableHead
											aria-colindex={3}
											isTab
											{...getResizeProps('locationId', 'Ubicación')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="locationId"
											size="xLarge"
											className="@t-xl:table-cell hidden"
										>
											Ubicación
										</TableHead>
									)}
									{isColumnVisible('ipAddress') && (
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
									)}
									{isColumnVisible('serial') && (
										<TableHead
											aria-colindex={5}
											className="@t-md:table-cell hidden"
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
									)}
									{isColumnVisible('categoryId') && (
										<TableHead
											aria-colindex={6}
											isTab
											{...getResizeProps('categoryId', 'Categoría')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="categoryId"
											size="small"
											className="@t-1xl:table-cell hidden"
										>
											Categoria
										</TableHead>
									)}
									{isColumnVisible('brandId') && (
										<TableHead
											aria-colindex={7}
											isTab
											{...getResizeProps('brandId', 'Marca')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="brandId"
											size="small"
											className="@t-lg:table-cell hidden"
										>
											Marca
										</TableHead>
									)}
									{isColumnVisible('modelId') && (
										<TableHead
											aria-colindex={8}
											className="@t-sm:table-cell hidden"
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
									)}
									{isColumnVisible('computerName') && (
										<TableHead
											aria-colindex={9}
											isTab
											{...getResizeProps('computerName', 'Nombre de Equipo')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="computerName"
											size="small"
											className="@t-lg:table-cell hidden"
										>
											Nombre de Equipo
										</TableHead>
									)}
									{isColumnVisible('operatingSystemId') && (
										<TableHead
											aria-colindex={10}
											isTab
											{...getResizeProps('operatingSystemId', 'Sistema Operativo')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="operatingSystemId"
											size="medium"
											className="@t-2xl:table-cell hidden"
										>
											Sistema Operativo
										</TableHead>
									)}
									{isColumnVisible('observation') && (
										<TableHead
											aria-colindex={11}
											isTab
											{...getResizeProps('observation', 'Observaciones')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="observation"
											size="medium"
											className="@t-3xl:table-cell hidden"
										>
											Observaciones
										</TableHead>
									)}
									<TableHead aria-colindex={12} isTab stickyRight size="xSmall" width={64}>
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
												<TableDeviceComputer
													handleViewDetails={handleViewDetails}
													devices={devices.data}
													isSelected={isSelected}
													onToggleSelect={toggleItem}
													isColumnVisible={isColumnVisible}
												/>
											)}
										</TableGenericDeviceBody>
									}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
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
