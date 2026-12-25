import { memo, useMemo } from 'react'
import { useGetAllModel } from '@/entities/model/models/infra/hook/useGetAllModel'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { ModelGetByCriteria } from '@/entities/model/models/application/ModelGetByCriteria'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { ModelTableLoading } from './ModelTableLoading'
import { type ModelFilters } from '@/entities/model/models/application/CreateModelsQueryParams'

const MODEL_TABLE_DEFAULT_WIDTHS = {
	mainCategoryId: 180,
	categoryId: 150,
	brandId: 150,
	name: 240,
	generic: 112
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
import { TableModels } from '@/entities/model/models/infra/ui/TableModels'
interface TableModelWrapperProps {
	query: ModelFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

const REFETCH_INTERVAL_IN_MS = 60000 // 1 min
export const TableModelWrapper = memo(
	({ query, handlePageSize, handlePageClick, handleSort }: TableModelWrapperProps) => {
		const {
			data: models,
			isError,
			isLoading,
			isFetching,
			isPlaceholderData
		} = useGetAllModel({
			query,
			refetchInterval: REFETCH_INTERVAL_IN_MS
		})
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'model-table-column-widths-v1',
			defaultWidths: MODEL_TABLE_DEFAULT_WIDTHS
		})
		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? ModelGetByCriteria.defaultPageSize
			}).map((_, index) => <ModelTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={models?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={ModelGetByCriteria.defaultPageSize}
						actions={
							<TableResetWidthsButton
								visible={hasCustomWidths}
								onReset={resetAllWidths}
							/>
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
									<TableHead
										aria-colindex={1}
										{...getResizeProps('mainCategoryId', 'Categoría')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="mainCategoryId"
										size="large"
									>
										Categoria
									</TableHead>
									<TableHead
										aria-colindex={2}
										{...getResizeProps('categoryId', 'SubCategoría')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="categoryId"
										size="medium"
									>
										SubCategoria
									</TableHead>
									<TableHead
										aria-colindex={3}
										{...getResizeProps('brandId', 'Marca')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="brandId"
										size="medium"
									>
										Marca
									</TableHead>
									<TableHead
										aria-colindex={4}
										{...getResizeProps('name', 'Modelo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="name"
										size="auto"
									>
										Modelo
									</TableHead>
									<TableHead
										aria-colindex={5}
										{...getResizeProps('generic', 'Genérico')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="generic"
										size="small"
										className="@t-md:table-cell hidden"
									>
										Genérico
									</TableHead>
									<TableHead aria-colindex={6} isTab stickyRight size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{models !== undefined && (
										<TableModels isError={isError} models={models.data} />
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{models && !isLoading && !isError && (
					<PaginationBar
						registerOptions={ModelGetByCriteria.pageSizeOptions}
						totalPages={models?.info?.totalPage}
						total={models?.info?.total}
						currentPage={models?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	}
)

TableModelWrapper.displayName = 'TableModelWrapper'
