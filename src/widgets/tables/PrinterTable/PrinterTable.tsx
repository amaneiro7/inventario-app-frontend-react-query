import { memo, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { useGetAllPrinterDevices } from '@/entities/devices/devices/infra/hook/useGetAllPrinterDevices'
import { DevicePrinterFilter } from '@/entities/devices/devices/application/printer/DevicePrinterFilter'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { useTableSelection } from '@/shared/lib/hooks/useTableSelection'
import { DeviceBulkActionsBar } from '@/features/device-bulk-actions/ui/DeviceBulkActionsBar'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableSelectionHead } from '@/shared/ui/Table/TableSelectionCheckbox'
import { LoadingPrinterRow } from './LoadingPrinterRow'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

const PRINTER_TABLE_DEFAULT_WIDTHS = {
	employeeId: 120,
	locationId: 210,
	ipAddress: 120,
	serial: 150,
	categoryId: 200,
	brandId: 112,
	modelId: 150,
	observation: 220
} as const

import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { TypeOfSiteTabNav } from '@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceBody'
import { TableDevicePrinter } from '@/entities/devices/devices/infra/ui/DeviceTable/TableDevicePrinter'
interface TablePrinterWrapperProps {
	query: DeviceBaseFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const TablePrinterWrapper = memo(
	({
		query,
		handleSort,
		handleChange,
		handlePageSize,
		handlePageClick
	}: TablePrinterWrapperProps) => {
		const { devices, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllPrinterDevices(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
			useTableGenericDeviceBody<DeviceDto>()
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'printer-table-column-widths-v1',
			defaultWidths: PRINTER_TABLE_DEFAULT_WIDTHS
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
				length: query.pageSize ?? DevicePrinterFilter.defaultPageSize
			}).map((_, index) => <LoadingPrinterRow key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={devices?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={DevicePrinterFilter.defaultPageSize}
						actions={
							<TableResetWidthsButton
								visible={hasCustomWidths}
								onReset={resetAllWidths}
							/>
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
									<TableSelectionHead
										checked={allOnPageSelected}
										indeterminate={someOnPageSelected && !allOnPageSelected}
										disabled={!devices?.data?.length}
										onChange={toggleAllOnPage}
									/>
									<TableHead
										aria-colindex={2}
										isTab
										{...getResizeProps('employeeId', 'Usuario')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="employeeId"
										size="small"
										className="@t-2lg:table-cell hidden"
									>
										Usuario
									</TableHead>
									<TableHead
										aria-colindex={2}
										isTab
										{...getResizeProps('locationId', 'Ubicación')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="locationId"
										size="xLarge"
									>
										Ubicación
									</TableHead>
									<TableHead
										aria-colindex={3}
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
										aria-colindex={4}
										className="@t-1md:table-cell hidden"
										isTab
										{...getResizeProps('serial', 'Serial')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="serial"
										size="medium"
									>
										Serial
									</TableHead>
									<TableHead
										aria-colindex={5}
										isTab
										{...getResizeProps('categoryId', 'Categoría')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="categoryId"
										size="xLarge"
										className="@t-1lg:table-cell hidden"
									>
										Categoria
									</TableHead>
									<TableHead
										aria-colindex={6}
										isTab
										{...getResizeProps('brandId', 'Marca')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="brandId"
										size="small"
										className="@t-md:table-cell hidden"
									>
										Marca
									</TableHead>
									<TableHead
										aria-colindex={7}
										className="@t-1sm:table-cell hidden"
										isTab
										{...getResizeProps('modelId', 'Modelo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="modelId"
										size="medium"
									>
										Modelo
									</TableHead>
									<TableHead
										aria-colindex={8}
										isTab
										{...getResizeProps('observation', 'Observaciones')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="observation"
										size="auto"
										className="@t-1xl:table-cell hidden"
									>
										Observaciones
									</TableHead>
									<TableHead aria-colindex={9} isTab stickyRight size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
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
											<TableDevicePrinter
												handleViewDetails={handleViewDetails}
												devices={devices.data}
												isSelected={isSelected}
												onToggleItem={toggleItem}
											/>
										)}
									</TableGenericDeviceBody>
								}
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{devices && !isLoading && !isError && (
					<PaginationBar
						registerOptions={DevicePrinterFilter.pageSizeOptions}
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
	}
)

TablePrinterWrapper.displayName = 'TablePrinterWrapper'
