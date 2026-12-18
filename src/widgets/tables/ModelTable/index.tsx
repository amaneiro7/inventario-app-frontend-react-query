import { lazy, memo, Suspense, useMemo } from 'react'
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

const TableModels = lazy(() =>
	import('@/entities/model/models/infra/ui/TableModels').then(m => ({
		default: m.TableModels
	}))
)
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
			isLoading
		} = useGetAllModel({
			query,
			refetchInterval: REFETCH_INTERVAL_IN_MS
		})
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
					<div className="w-full overflow-x-auto rounded-lg">
						<Table resizable>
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
										className="hidden md:table-cell"
									>
										Genérico
									</TableHead>
									<TableHead aria-colindex={6} isTab size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{models !== undefined && (
										<Suspense fallback={SkeletonFallback}>
											<TableModels isError={isError} models={models.data} />
										</Suspense>
									)}
								</>
							</TableBody>
						</Table>
					</div>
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
