import { Suspense, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { GenericTableDeviceSkeleton } from '@/widgets/tables/GenericTableDeviceSkeleton'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'

const GENERIC_DEVICE_TABLE_DEFAULT_WIDTHS = {
	employeeId: 120,
	locationId: 220,
	serial: 130,
	categoryId: 120,
	brandId: 112,
	modelId: 185,
	observation: 220
} as const

import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { TypeOfSiteTabNav } from '@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TableSelectionHead } from '@/shared/ui/Table/TableSelectionCheckbox'
import { DeviceBulkActionsBar } from '@/features/device-bulk-actions/ui/DeviceBulkActionsBar'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface TableLayoutSelection {
	selectedCount: number
	selectedItems: DeviceDto[]
	allOnPageSelected: boolean
	someOnPageSelected: boolean
	hasRows: boolean
	onToggleAllOnPage: () => void
	onClearSelection: () => void
}

interface TableLayoutProps<T> {
	children?: React.ReactElement<T>
	storageKey?: string
	total?: number
	pageSize?: number
	pageNumber?: number
	defaultPageSize?: number
	typeOfSiteId?: string
	isLoading?: boolean
	isFetching?: boolean
	isPlaceholderData?: boolean
	isError?: boolean
	pageSizeOptions: number[]
	totalPage?: number
	page?: number
	orderBy?: string
	orderType?: OrderTypes
	dataIsLoaded: boolean
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handlePageSize: (pageSize: number) => void
	selection?: TableLayoutSelection
}

export function TableLayout<T>({
	children,
	storageKey = 'generic-device-table-column-widths-v1',
	defaultPageSize = 25,
	pageNumber,
	pageSize,
	total,
	typeOfSiteId,
	isLoading,
	isFetching,
	isPlaceholderData,
	isError,
	dataIsLoaded,
	pageSizeOptions,
	totalPage,
	page,
	orderBy,
	orderType,
	handleChange,
	handleSort,
	handlePageClick,
	handlePageSize,
	selection
}: TableLayoutProps<T>) {
	const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
		storageKey,
		defaultWidths: GENERIC_DEVICE_TABLE_DEFAULT_WIDTHS
	})

	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)

	const SkeletonFallback = useMemo(() => {
		return Array.from({ length: pageSize ?? defaultPageSize }).map((_, index) => (
			<GenericTableDeviceSkeleton key={`loader-${index}`} />
		))
	}, [pageSize, defaultPageSize])
	return (
		<>
			<TablePageWrapper>
				<TabsNav
					isLoading={isLoading}
					isFetching={isRefreshing}
					total={total}
					pageSize={pageSize}
					pageNumber={pageNumber}
					defaultPageSize={defaultPageSize}
					actions={
						<TableResetWidthsButton
							visible={hasCustomWidths}
							onReset={resetAllWidths}
						/>
					}
				>
					<TypeOfSiteTabNav handleChange={handleChange} value={typeOfSiteId} />
				</TabsNav>
				<TableScrollContainer
					isFetching={isRefreshing}
					isStaleData={isStaleData}
					className="rounded-e-lg rounded-b-lg"
				>
					<Table resizable isFetching={isStaleData}>
						<TableHeader>
							<TableRow>
								{selection && (
									<TableSelectionHead
										checked={selection.allOnPageSelected}
										indeterminate={
											selection.someOnPageSelected &&
											!selection.allOnPageSelected
										}
										disabled={!selection.hasRows}
										onChange={selection.onToggleAllOnPage}
									/>
								)}
								<TableHead
									aria-colindex={selection ? 2 : 1}
									isTab
									{...getResizeProps('employeeId', 'Usuario')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="employeeId"
									size="small"
								>
									Usuario
								</TableHead>
								<TableHead
									aria-colindex={2}
									isTab
									{...getResizeProps('locationId', 'Ubicación')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="locationId"
									size="auto"
									className="@t-md:table-cell hidden"
								>
									Ubicación
								</TableHead>
								<TableHead
									aria-colindex={3}
									className="@t-1md:table-cell hidden"
									isTab
									{...getResizeProps('serial', 'Serial')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="serial"
									size="small"
								>
									Serial
								</TableHead>
								<TableHead
									aria-colindex={4}
									isTab
									{...getResizeProps('categoryId', 'Categoría')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="categoryId"
									size="small"
									className="@t-2lg:table-cell hidden"
								>
									Categoria
								</TableHead>
								<TableHead
									aria-colindex={5}
									isTab
									{...getResizeProps('brandId', 'Marca')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="brandId"
									size="small"
									className="@t-lg:table-cell hidden"
								>
									Marca
								</TableHead>
								<TableHead
									aria-colindex={6}
									isTab
									{...getResizeProps('modelId', 'Modelo')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="modelId"
									size="large"
								>
									Modelo
								</TableHead>
								<TableHead
									aria-colindex={7}
									isTab
									{...getResizeProps('observation', 'Observaciones')}
									handleSort={eventManager(handleSort)}
									orderBy={orderBy}
									orderType={orderType}
									orderByField="observation"
									size="auto"
									className="@t-xl:table-cell hidden"
								>
									Observaciones
								</TableHead>
								<TableHead aria-colindex={8} isTab stickyRight size="xSmall" width={64}>
									<span className="sr-only">Acciones</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<>
								{isLoading && SkeletonFallback}
								<Suspense fallback={SkeletonFallback}>{children}</Suspense>
							</>
						</TableBody>
					</Table>
				</TableScrollContainer>
			</TablePageWrapper>
			{dataIsLoaded && !isLoading && !isError && (
				<PaginationBar
					registerOptions={pageSizeOptions}
					totalPages={totalPage}
					total={total}
					currentPage={page}
					pageSize={pageSize}
					handlePageClick={handlePageClick}
					handlePageSize={handlePageSize}
				/>
			)}
			{selection && (
				<DeviceBulkActionsBar
					selectedCount={selection.selectedCount}
					selectedDevices={selection.selectedItems}
					onClearSelection={selection.onClearSelection}
				/>
			)}
		</>
	)
}
