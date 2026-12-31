import { memo, useMemo } from 'react'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { DeviceComputerFilter } from '@/entities/devices/devices/application/computerFilter/DeviceComputerFilter'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { useGetAllComputerDevices } from '@/entities/devices/devices/infra/hook/useGetAllComputerDevices'
import { TableDeviceComputer } from '@/entities/devices/devices/infra/ui/DeviceTable/TableDeviceComputer'
import { TableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceBody'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { downloadSelectedDevicesCsv } from '@/features/device-bulk-actions/model/exportSelectedDevicesCsv'
import { DeviceBulkActionsBar } from '@/features/device-bulk-actions/ui/DeviceBulkActionsBar'
import { TypeOfSiteTabNav } from '@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { useTableColumnVisibility } from '@/shared/lib/hooks/useTableColumnVisibility'
import { useTableSelection } from '@/shared/lib/hooks/useTableSelection'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableColumnVisibilityMenu } from '@/shared/ui/Table/TableColumnVisibilityMenu'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import {
	COMPUTER_TABLE_COLUMN_DEFS,
	COMPUTER_TABLE_COLUMNS,
	COMPUTER_TABLE_DEFAULT_WIDTHS
} from './computerTableColumns'
import { LoadingComputerRow } from './LoadingComputerRow'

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

		const visibleColumns = useMemo(
			() => COMPUTER_TABLE_COLUMN_DEFS.filter(col => isColumnVisible(col.id)),
			[isColumnVisible]
		)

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
													el.indeterminate =
														someOnPageSelected && !allOnPageSelected
												}
											}}
											aria-label="Seleccionar todos los equipos de esta página"
											checked={allOnPageSelected}
											disabled={!devices?.data?.length}
											onChange={toggleAllOnPage}
											className="accent-naranja-500 h-4 w-4 cursor-pointer rounded align-middle disabled:cursor-not-allowed disabled:opacity-50"
										/>
									</TableHead>
									{visibleColumns.map((col, idx) => (
										<TableHead
											key={col.id}
											aria-colindex={idx + 2}
											isTab
											{...getResizeProps(col.id, col.header)}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField={col.id}
											size={col.size}
											className={col.className}
										>
											{col.header}
										</TableHead>
									))}
									<TableHead
										aria-colindex={visibleColumns.length + 2}
										isTab
										stickyRight
										size="xSmall"
										width={64}
									>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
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
