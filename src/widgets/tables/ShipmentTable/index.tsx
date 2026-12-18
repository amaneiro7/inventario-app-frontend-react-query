import { lazy, memo, Suspense, useMemo } from 'react'
import { ShipmentGetByCriteria } from '@/entities/shipment/application/ShipmentGetByCriteria'
import { useGetAllShipments } from '@/entities/shipment/infra/hooks/useGetAllShipment'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { ShipmentTableLoading } from './ShipmentTableLoading'
import { type ShipmentFilters } from '@/entities/shipment/application/createShipmentQueryParams'

const SHIPMENT_TABLE_DEFAULT_WIDTHS = {
	shipmentCode: 130,
	status: 100,
	sentBy: 130,
	origin: 185,
	destination: 185,
	reason: 110,
	deviceCount: 110,
	shipmentDate: 130,
	deliveryDate: 130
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

const TableShipment = lazy(() =>
	import('@/entities/shipment/infra/ui/TableShipment').then(m => ({ default: m.TableShipment }))
)

interface TableShipmentWrapperProps {
	query: ShipmentFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const TableShipmentWrapper = memo(
	({ query, handleSort, handlePageSize, handlePageClick }: TableShipmentWrapperProps) => {
		const { data: shipments, isError, isLoading } = useGetAllShipments(query)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'shipment-table-column-widths-v1',
			defaultWidths: SHIPMENT_TABLE_DEFAULT_WIDTHS
		})

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? ShipmentGetByCriteria.defaultPageSize
			}).map((_, index) => <ShipmentTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])

		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						total={shipments?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={ShipmentGetByCriteria.defaultPageSize}
						actions={
							<TableResetWidthsButton
								visible={hasCustomWidths}
								onReset={resetAllWidths}
							/>
						}
					/>

					<div className="w-full overflow-x-auto rounded-lg">
						<Table resizable>
							<TableHeader>
								<TableRow>
									<TableHead
										aria-colindex={1}
										{...getResizeProps('shipmentCode', 'Código de envío')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="shipmentCode"
										size="small"
									>
										Código de envio
									</TableHead>
									<TableHead
										aria-colindex={2}
										{...getResizeProps('status', 'Estatus')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="status"
										size="xSmall"
										className="xs:table-cell hidden"
									>
										Estatus
									</TableHead>
									<TableHead
										aria-colindex={3}
										{...getResizeProps('sentBy', 'Enviado por')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="sentBy"
										size="small"
										className="hidden 2xl:table-cell"
									>
										Enviado por
									</TableHead>
									<TableHead
										aria-colindex={4}
										{...getResizeProps('origin', 'Origen')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="origin"
										size="large"
										className="1xl:table-cell hidden"
									>
										Origen
									</TableHead>
									<TableHead
										aria-colindex={5}
										{...getResizeProps('destination', 'Destino')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="destination"
										size="large"
										className="1md:table-cell hidden"
									>
										Destino
									</TableHead>
									<TableHead
										aria-colindex={6}
										{...getResizeProps('reason', 'Motivo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="reason"
										size="xSmall"
										className="hidden lg:table-cell"
									>
										Motivo
									</TableHead>
									<TableHead
										aria-colindex={7}
										{...getResizeProps('deviceCount', 'N° de Equipos')}
										size="xSmall"
										className="2lg:table-cell hidden"
									>
										N° de Equipos
									</TableHead>
									<TableHead
										aria-colindex={8}
										{...getResizeProps('shipmentDate', 'Fecha de Envío')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="shipmentDate"
										size="small"
										className="hidden md:table-cell"
									>
										Fecha de Envio
									</TableHead>
									<TableHead
										aria-colindex={9}
										{...getResizeProps('deliveryDate', 'Fecha de Entrega')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="deliveryDate"
										size="small"
										className="1md:table-cell hidden"
									>
										Fecha de Entrega
									</TableHead>
									<TableHead aria-colindex={10} isTab size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}

									{shipments !== undefined && (
										<Suspense fallback={SkeletonFallback}>
											<TableShipment
												isError={isError}
												shipments={shipments.data}
											/>
										</Suspense>
									)}
								</>
							</TableBody>
						</Table>
					</div>
				</TablePageWrapper>
				{shipments && !isLoading && !isError && (
					<PaginationBar
						registerOptions={ShipmentGetByCriteria.pageSizeOptions}
						totalPages={shipments?.info?.totalPage}
						total={shipments?.info?.total}
						currentPage={shipments?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	}
)

TableShipmentWrapper.displayName = 'TableShipmentWrapper'
