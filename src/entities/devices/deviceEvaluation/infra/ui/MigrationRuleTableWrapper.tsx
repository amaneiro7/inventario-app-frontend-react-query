import { memo, useMemo } from 'react'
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

import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { MigrationRuleTable } from './MigrationRuleTable'

interface MigrationRuleWrapperProps {
	query: MigrationRuleFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const MigrationRuleTableWrapper = memo(
	({ handlePageClick, handlePageSize, handleSort, query }: MigrationRuleWrapperProps) => {
		const { data: migrationRules, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllMigrationRules(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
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
						isFetching={isRefreshing}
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
									<TableHead aria-colindex={5} stickyRight size="xSmall" width={84}>
										{/* <span className="sr-only">Acciones</span> */}
										Acciones
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{migrationRules !== undefined && (
										<MigrationRuleTable
											isError={isError}
											migrationRules={migrationRules.data}
										/>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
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
