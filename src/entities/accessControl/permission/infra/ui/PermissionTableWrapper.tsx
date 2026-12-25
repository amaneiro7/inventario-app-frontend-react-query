import { memo, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { useGetAllPermissions } from '../hooks/useGetAllPermission'
import { PermissionGetByCriteria } from '../../application/PermissionGetByCriteria'
import { PermissionTableLoading } from './PermissionTableLoading'
import { PermissionTable } from './PermissionTable'
import { type PermissionFilters } from '../../application/createPermissionQueryParams'

const PERMISSION_TABLE_DEFAULT_WIDTHS = {
	name: 260,
	description: 360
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

interface TablePermissionWrapperProps {
	query: PermissionFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const PermissionTableWrapper = memo(
	({ handlePageClick, handlePageSize, handleSort, query }: TablePermissionWrapperProps) => {
		const { data: permissions, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllPermissions(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'permission-table-column-widths-v1',
			defaultWidths: PERMISSION_TABLE_DEFAULT_WIDTHS
		})

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? PermissionGetByCriteria.defaultPageSize
			}).map((_, index) => <PermissionTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={permissions?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={PermissionGetByCriteria.defaultPageSize}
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
										{...getResizeProps('name', 'Nombre')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="name"
										size="xxLarge"
									>
										Nombre
									</TableHead>
									<TableHead
										aria-colindex={2}
										{...getResizeProps('description', 'Descripción')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="description"
										size="auto"
									>
										Descripción
									</TableHead>

									<TableHead aria-colindex={3} stickyRight size="xSmall" width={84}>
										{/* <span className="sr-only">Acciones</span> */}
										Acciones
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{permissions !== undefined && (
										<PermissionTable
											isError={isError}
											permissions={permissions.data}
										/>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{permissions && !isLoading && !isError && (
					<PaginationBar
						registerOptions={PermissionGetByCriteria.pageSizeOptions}
						totalPages={permissions?.info?.totalPage}
						total={permissions?.info?.total}
						currentPage={permissions?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	}
)

PermissionTableWrapper.displayName = 'PermissionTableWrapper'
