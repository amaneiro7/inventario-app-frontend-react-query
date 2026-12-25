import { memo, useMemo } from 'react'
import { ShipmentGetByCriteria } from '@/entities/shipment/application/ShipmentGetByCriteria'
import { useGetAllShipments } from '@/entities/shipment/infra/hooks/useGetAllShipment'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableColumnVisibilityMenu } from '@/shared/ui/Table/TableColumnVisibilityMenu'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { useTableColumnVisibility } from '@/shared/lib/hooks/useTableColumnVisibility'
import { downloadRowsAsCsv, type CsvColumn } from '@/shared/lib/utils/exportToCsv'
import { formatDateToUTC } from '@/shared/lib/utils/formatDateToUTC'
import { getShipmentStatusText } from '@/entities/shipment/infra/ui/GetShipmentStatusText'
import { type StatusEnum } from '@/entities/shipment/domain/value-object/ShipmentStatus'
import { type ShipmentDto } from '@/entities/shipment/domain/dto/Shipment.dto'
import { ShipmentTableLoading } from './ShipmentTableLoading'
import { type ShipmentFilters } from '@/entities/shipment/application/createShipmentQueryParams'

const SHIPMENT_TABLE_COLUMNS = [
	{ id: 'shipmentCode', label: 'Código de envío', alwaysVisible: true },
	{ id: 'status', label: 'Estatus' },
	{ id: 'sentBy', label: 'Enviado por' },
	{ id: 'origin', label: 'Origen' },
	{ id: 'destination', label: 'Destino' },
	{ id: 'reason', label: 'Motivo' },
	{ id: 'deviceCount', label: 'N° de Equipos' },
	{ id: 'shipmentDate', label: 'Fecha de Envío' },
	{ id: 'deliveryDate', label: 'Fecha de Entrega' }
] as const

const SHIPMENT_CSV_COLUMNS: readonly CsvColumn<ShipmentDto>[] = [
	{ header: 'Código de envío', getValue: row => row.shipmentCode },
	{ header: 'Estatus', getValue: row => getShipmentStatusText(row.status as StatusEnum) },
	{
		header: 'Enviado por',
		getValue: row =>
			`${row.fromUser?.employee?.name ?? ''} ${row.fromUser?.employee?.lastName ?? ''}`.trim()
	},
	{ header: 'Origen', getValue: row => row.originLocation?.name ?? '' },
	{ header: 'Destino', getValue: row => row.destinationLocation?.name ?? '' },
	{ header: 'Motivo', getValue: row => row.reason },
	{ header: 'N° de Equipos', getValue: row => row.shipmentDevice.length },
	{ header: 'Fecha de Envío', getValue: row => formatDateToUTC(row.shipmentDate) },
	{
		header: 'Fecha de Entrega',
		getValue: row => (row.deliveryDate ? formatDateToUTC(row.deliveryDate) : 'Pendiente')
	}
]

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

import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TableShipment } from '@/entities/shipment/infra/ui/TableShipment'

interface TableShipmentWrapperProps {
	query: ShipmentFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const TableShipmentWrapper = memo(
	({ query, handleSort, handlePageSize, handlePageClick }: TableShipmentWrapperProps) => {
		const { data: shipments, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllShipments(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'shipment-table-column-widths-v1',
			defaultWidths: SHIPMENT_TABLE_DEFAULT_WIDTHS
		})
		const {
			columns: visibilityColumns,
			isColumnVisible,
			toggleColumn,
			resetColumns,
			hiddenCount
		} = useTableColumnVisibility({
			storageKey: 'shipment-table-v1',
			columns: SHIPMENT_TABLE_COLUMNS
		})

		const handleExportVisibleCsv = () => {
			downloadRowsAsCsv({
				rows: shipments?.data ?? [],
				columns: SHIPMENT_CSV_COLUMNS,
				filenamePrefix: 'envios'
			})
		}

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? ShipmentGetByCriteria.defaultPageSize
			}).map((_, index) => (
				<ShipmentTableLoading key={`loader-${index}`} isColumnVisible={isColumnVisible} />
			))
		}, [query.pageSize, isColumnVisible])

		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={shipments?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={ShipmentGetByCriteria.defaultPageSize}
						actions={
							<>
								<TableExportCsvButton
									disabled={!shipments?.data?.length}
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
					/>

					<TableScrollContainer
						isFetching={isRefreshing}
						isStaleData={isStaleData}
						className="rounded-lg"
					>
						<Table resizable isFetching={isStaleData}>
							<TableHeader>
								<TableRow>
									{isColumnVisible('shipmentCode') && (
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
									)}
									{isColumnVisible('status') && (
										<TableHead
											aria-colindex={2}
											{...getResizeProps('status', 'Estatus')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="status"
											size="xSmall"
											className="@t-xs:table-cell hidden"
										>
											Estatus
										</TableHead>
									)}
									{isColumnVisible('sentBy') && (
										<TableHead
											aria-colindex={3}
											{...getResizeProps('sentBy', 'Enviado por')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="sentBy"
											size="small"
											className="@t-2xl:table-cell hidden"
										>
											Enviado por
										</TableHead>
									)}
									{isColumnVisible('origin') && (
										<TableHead
											aria-colindex={4}
											{...getResizeProps('origin', 'Origen')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="origin"
											size="large"
											className="@t-1xl:table-cell hidden"
										>
											Origen
										</TableHead>
									)}
									{isColumnVisible('destination') && (
										<TableHead
											aria-colindex={5}
											{...getResizeProps('destination', 'Destino')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="destination"
											size="large"
											className="@t-1md:table-cell hidden"
										>
											Destino
										</TableHead>
									)}
									{isColumnVisible('reason') && (
										<TableHead
											aria-colindex={6}
											{...getResizeProps('reason', 'Motivo')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="reason"
											size="xSmall"
											className="@t-lg:table-cell hidden"
										>
											Motivo
										</TableHead>
									)}
									{isColumnVisible('deviceCount') && (
										<TableHead
											aria-colindex={7}
											{...getResizeProps('deviceCount', 'N° de Equipos')}
											size="xSmall"
											className="@t-2lg:table-cell hidden"
										>
											N° de Equipos
										</TableHead>
									)}
									{isColumnVisible('shipmentDate') && (
										<TableHead
											aria-colindex={8}
											{...getResizeProps('shipmentDate', 'Fecha de Envío')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="shipmentDate"
											size="small"
											className="@t-md:table-cell hidden"
										>
											Fecha de Envio
										</TableHead>
									)}
									{isColumnVisible('deliveryDate') && (
										<TableHead
											aria-colindex={9}
											{...getResizeProps('deliveryDate', 'Fecha de Entrega')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="deliveryDate"
											size="small"
											className="@t-1md:table-cell hidden"
										>
											Fecha de Entrega
										</TableHead>
									)}
									<TableHead aria-colindex={10} isTab stickyRight size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}

									{shipments !== undefined && (
										<TableShipment
											isError={isError}
											shipments={shipments.data}
											isColumnVisible={isColumnVisible}
										/>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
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
