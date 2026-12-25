import { memo, useMemo } from 'react'
import { HistoryGetByCriteria } from '@/entities/history/application/HistoryGetByCriteria'
import { useGetAllHistorys } from '@/entities/history/infra/hook/useGetAllHistory'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableColumnVisibilityMenu } from '@/shared/ui/Table/TableColumnVisibilityMenu'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { useTableColumnVisibility } from '@/shared/lib/hooks/useTableColumnVisibility'
import { downloadRowsAsCsv, type CsvColumn } from '@/shared/lib/utils/exportToCsv'
import {
	resolveHistoryEntitySummary,
	resolveHistoryUserName
} from '@/entities/history/lib/historyEntityHelpers'
import { getHistoryActionText } from '@/entities/history/infra/ui/getHistoryActionText'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'
import { HistoryTableLoading } from './HistoryTableLoading'
import { type HistoryFilters } from '@/entities/history/application/createHistoryQueryParams'

const HISTORY_TABLE_COLUMNS = [
	{ id: 'userId', label: 'Realizado por', alwaysVisible: true },
	{ id: 'action', label: 'Acción' },
	{ id: 'categoryId', label: 'Entidad / Categoría' },
	{ id: 'serial', label: 'Registro / Serial' },
	{ id: 'updatedAt', label: 'Fecha de Actualización' }
] as const

const HISTORY_CSV_COLUMNS: readonly CsvColumn<HistoryDto>[] = [
	{ header: 'Realizado por', getValue: row => resolveHistoryUserName(row) },
	{ header: 'Acción', getValue: row => getHistoryActionText(row.action) },
	{
		header: 'Entidad / Categoría',
		getValue: row => resolveHistoryEntitySummary(row).categoryOrSubLabel
	},
	{ header: 'Registro / Serial', getValue: row => resolveHistoryEntitySummary(row).targetLabel },
	{
		header: 'Fecha',
		getValue: row => new Date(row.updatedAt || row.createdAt).toLocaleString()
	}
]

const HISTORY_TABLE_DEFAULT_WIDTHS = {
	userId: 160,
	action: 120,
	categoryId: 130,
	serial: 140,
	updatedAt: 160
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

interface TableHistoryWrapperProps {
	query: HistoryFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

import { TableHistory } from '@/entities/history/infra/ui/TableHistory'

export const TableHistoryWrapper = memo(
	({ query, handleSort, handlePageSize, handlePageClick }: TableHistoryWrapperProps) => {
		const { data: histories, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllHistorys(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'history-table-column-widths-v1',
			defaultWidths: HISTORY_TABLE_DEFAULT_WIDTHS
		})
		const {
			columns: visibilityColumns,
			isColumnVisible,
			toggleColumn,
			resetColumns,
			hiddenCount
		} = useTableColumnVisibility({
			storageKey: 'history-table-v1',
			columns: HISTORY_TABLE_COLUMNS
		})

		const handleExportVisibleCsv = () => {
			downloadRowsAsCsv({
				rows: histories?.data ?? [],
				columns: HISTORY_CSV_COLUMNS,
				filenamePrefix: 'historial'
			})
		}
		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? HistoryGetByCriteria.defaultPageSize
			}).map((_, index) => (
				<HistoryTableLoading key={`loader-${index}`} isColumnVisible={isColumnVisible} />
			))
		}, [query.pageSize, isColumnVisible])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={histories?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={HistoryGetByCriteria.defaultPageSize}
						actions={
							<>
								<TableExportCsvButton
									disabled={!histories?.data?.length}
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
									{isColumnVisible('userId') && (
										<TableHead
											aria-colindex={1}
											{...getResizeProps('userId', 'Realizado por')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="userId"
											size="medium"
										>
											Realizado por
										</TableHead>
									)}
									{isColumnVisible('action') && (
										<TableHead
											aria-colindex={2}
											{...getResizeProps('action', 'Acción')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="action"
											size="small"
											className="@t-md:table-cell hidden"
										>
											Acción
										</TableHead>
									)}
									{isColumnVisible('categoryId') && (
										<TableHead
											aria-colindex={3}
											{...getResizeProps('categoryId', 'Entidad / Categoría')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="categoryId"
											size="small"
											className="@t-lg:table-cell hidden"
										>
											Entidad / Categoría
										</TableHead>
									)}
									{isColumnVisible('serial') && (
										<TableHead
											aria-colindex={4}
											{...getResizeProps('serial', 'Registro / Serial')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="serial"
											size="small"
										>
											Registro / Serial
										</TableHead>
									)}
									{isColumnVisible('updatedAt') && (
										<TableHead
											aria-colindex={5}
											{...getResizeProps('updatedAt', 'Fecha de Actualización')}
											handleSort={eventManager(handleSort)}
											orderBy={query.orderBy}
											orderType={query.orderType}
											orderByField="updatedAt"
											size="small"
											className="@t-lg:table-cell hidden"
										>
											Fecha de Actualización
										</TableHead>
									)}
									<TableHead aria-colindex={6} stickyRight size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{histories !== undefined && (
										<TableHistory
											isError={isError}
											histories={histories.data}
											isColumnVisible={isColumnVisible}
										/>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{histories && !isLoading && !isError && (
					<PaginationBar
						registerOptions={HistoryGetByCriteria.pageSizeOptions}
						totalPages={histories?.info?.totalPage}
						total={histories?.info?.total}
						currentPage={histories?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	}
)

TableHistoryWrapper.displayName = 'TableHistoryWrapper'
