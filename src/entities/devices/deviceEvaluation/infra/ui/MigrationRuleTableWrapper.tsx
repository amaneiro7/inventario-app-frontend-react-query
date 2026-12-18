import { lazy, memo, Suspense, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { useGetAllMigrationRules } from '../hook/useGetAllMigrationRule'
import { MigrationRuleGetByCriteria } from '../../application/MigrationRuleGetByCriteria'
import { MigrationRuleTableLoading } from './MigrationRuleTableLoading'
import type { MigrationRuleFilters } from '../../application/createMigrationRuleQueryParams'

const MIGRATION_RULE_TABLE_DEFAULT_WIDTHS = {
	isActive: 112,
	minRamGb: 120,
	minDiskGb: 120,
	approvedCpus: 320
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

const MigrationRuleTable = lazy(() =>
	import('./MigrationRuleTable').then(m => ({ default: m.MigrationRuleTable }))
)

interface MigrationRuleWrapperProps {
	query: MigrationRuleFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const MigrationRuleTableWrapper = memo(
	({ handlePageClick, handlePageSize, handleSort, query }: MigrationRuleWrapperProps) => {
		const { data: migrationRules, isError, isLoading } = useGetAllMigrationRules(query)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'migration-rule-table-column-widths-v1',
			defaultWidths: MIGRATION_RULE_TABLE_DEFAULT_WIDTHS
		})

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? MigrationRuleGetByCriteria.defaultPageSize
			}).map((_, index) => <MigrationRuleTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						total={migrationRules?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={MigrationRuleGetByCriteria.defaultPageSize}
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
										{...getResizeProps('isActive', 'Estado')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="isActive"
										size="small"
									>
										Estado
									</TableHead>
									<TableHead
										aria-colindex={2}
										{...getResizeProps('minRamGb', 'RAM Mínima')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="minRamGb"
										size="small"
									>
										RAM Mínima
									</TableHead>
									<TableHead
										aria-colindex={3}
										{...getResizeProps('minDiskGb', 'Disco Mínimo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="minDiskGb"
										size="small"
									>
										Disco Mínimo
									</TableHead>
									<TableHead
										aria-colindex={4}
										{...getResizeProps('approvedCpus', 'Lista de CPUs Aprobados')}
										size="auto"
									>
										Lista de CPUs Aprobados
									</TableHead>
									<TableHead aria-colindex={5} size="xSmall" width={84}>
										{/* <span className="sr-only">Acciones</span> */}
										Acciones
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{migrationRules !== undefined && (
										<Suspense fallback={SkeletonFallback}>
											<MigrationRuleTable
												isError={isError}
												migrationRules={migrationRules.data}
											/>
										</Suspense>
									)}
								</>
							</TableBody>
						</Table>
					</div>
				</TablePageWrapper>
				{migrationRules && !isLoading && !isError && (
					<PaginationBar
						registerOptions={MigrationRuleGetByCriteria.pageSizeOptions}
						totalPages={migrationRules?.info?.totalPage}
						total={migrationRules?.info?.total}
						currentPage={migrationRules?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	}
)

MigrationRuleTableWrapper.displayName = 'MigrationRuleTableWrapper'
