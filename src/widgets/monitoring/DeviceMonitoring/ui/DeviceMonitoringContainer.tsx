import { lazy, memo, Suspense, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { DeviceComputerFilter } from '@/entities/devices/devices/application/computerFilter/DeviceComputerFilter'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TypeOfSiteTabNav } from '@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { DeviceMonitoringTableLoading } from './DeviceMonitoringTableLoading'
import { type DeviceMonitoringFilters } from '@/entities/devices/deviceMonitoring/application/createDeviceMonitoringQueryParams'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { type DeviceMonitoring } from '@/entities/devices/deviceMonitoring/domain/dto/DeviceMonitoring.dto'

const DEVICE_MONITORING_TABLE_DEFAULT_WIDTHS = {
	status: 112,
	computerName: 210,
	ipAddress: 120,
	locationId: 240,
	lastSuccess: 135,
	lastFailed: 145,
	lastScan: 135
} as const

interface DeviceMonitoringContainerProps {
	query: DeviceMonitoringFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
	deviceMonitorings: Response<DeviceMonitoring> | undefined
	isError: boolean
	isLoading: boolean
	isFetching?: boolean
	isPlaceholderData?: boolean
}

const TableDeviceMonitoring = lazy(() =>
	import('@/widgets/monitoring/DeviceMonitoring/ui/TableDeviceMonitoring').then(m => ({
		default: m.TableDeviceMonitoring
	}))
)

export const DeviceMonitoringContainer = memo(
	({
		query,
		deviceMonitorings,
		isError,
		isLoading,
		isFetching,
		isPlaceholderData,
		handleSort,
		handleChange,
		handlePageSize,
		handlePageClick
	}: DeviceMonitoringContainerProps) => {
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'device-monitoring-table-column-widths-v1',
			defaultWidths: DEVICE_MONITORING_TABLE_DEFAULT_WIDTHS
		})

		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? DeviceComputerFilter.defaultPageSize
			}).map((_, index) => <DeviceMonitoringTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={deviceMonitorings?.info?.total}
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
						<TypeOfSiteTabNav
							handleChange={handleChange}
							value={query.typeOfSiteId}
							omit={['ALMACEN']}
						/>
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
										{...getResizeProps('status', 'Estado')}
										size="small"
										isTab
									>
										Estado
									</TableHead>
									<TableHead
										aria-colindex={2}
										{...getResizeProps('computerName', 'Nombre de Equipo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="computerName"
										size="xLarge"
										isTab
									>
										Nombre de Equipo
									</TableHead>
									<TableHead
										aria-colindex={3}
										{...getResizeProps('ipAddress', 'Dirección IP')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="ipAddress"
										size="small"
										isTab
										className="@t-sm:table-cell hidden"
									>
										Dirección IP
									</TableHead>
									<TableHead
										aria-colindex={4}
										{...getResizeProps('locationId', 'Ubicación')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="locationId"
										size="xxLarge"
										isTab
										className="@t-1md:table-cell hidden"
									>
										Ubicación
									</TableHead>
									<TableHead
										aria-colindex={5}
										{...getResizeProps('lastSuccess', 'Última Conexión')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastSuccess"
										size="small"
										isTab
										className="@t-lg:table-cell hidden"
									>
										Última Conexión
									</TableHead>
									<TableHead
										aria-colindex={6}
										{...getResizeProps('lastFailed', 'Última Desconexión')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastFailed"
										size="small"
										isTab
										className="@t-xl:table-cell hidden"
									>
										Última Desconexión
									</TableHead>
									<TableHead
										aria-colindex={7}
										{...getResizeProps('lastScan', 'Último escaneo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastScan"
										size="small"
										isTab
										className="@t-1xl:table-cell hidden"
									>
										Último escaneo
									</TableHead>

									<TableHead aria-colindex={8} isTab stickyRight size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{deviceMonitorings !== undefined && (
										<Suspense fallback={SkeletonFallback}>
											<TableDeviceMonitoring
												isError={isError}
												devices={deviceMonitorings.data}
											/>
										</Suspense>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{deviceMonitorings && !isLoading && !isError && (
					<PaginationBar
						registerOptions={DeviceComputerFilter.pageSizeOptions}
						totalPages={deviceMonitorings?.info?.totalPage}
						total={deviceMonitorings?.info?.total}
						currentPage={deviceMonitorings?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	},
	(prevProps, nextProps) =>
		prevProps.query === nextProps.query &&
		prevProps.handleSort === nextProps.handleSort &&
		prevProps.handleChange === nextProps.handleChange &&
		prevProps.handlePageSize === nextProps.handlePageSize &&
		prevProps.handlePageClick === nextProps.handlePageClick &&
		prevProps.isLoading === nextProps.isLoading &&
		prevProps.isError === nextProps.isError &&
		prevProps.deviceMonitorings === nextProps.deviceMonitorings
)
