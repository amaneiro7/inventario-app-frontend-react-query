import { memo, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { useGetAllAccessPolicies } from '../hooks/useGetAllAccessPolicy'
import { AccessPolicyGetByCriteria } from '../../application/AccessPolicyGetByCriteria'
import { AccessPolicyTableLoading } from './AccesspolicyTableLoading'
import { type AccessPolicyFilters } from '../../application/createAccessPolicyQueryParams'

const ACCESS_POLICY_TABLE_DEFAULT_WIDTHS = {
	name: 160,
	priority: 96,
	roleId: 120,
	unidadId: 185,
	cargoId: 150,
	permissionGroup: 240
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
import { AccessPolicyTable } from './AccessPolicyTable'
interface TableAccessPolicyWrapperProps {
	query: AccessPolicyFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const AccessPolicyTableWrapper = memo(
	({ handlePageClick, handlePageSize, handleSort, query }: TableAccessPolicyWrapperProps) => {
		const { data: accessPolicies, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllAccessPolicies(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'access-policy-table-column-widths-v1',
			defaultWidths: ACCESS_POLICY_TABLE_DEFAULT_WIDTHS
		})

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? AccessPolicyGetByCriteria.defaultPageSize
			}).map((_, index) => <AccessPolicyTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={accessPolicies?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={AccessPolicyGetByCriteria.defaultPageSize}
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
										size="medium"
									>
										Nombre
									</TableHead>
									<TableHead
										className="@t-1md:table-cell hidden"
										aria-colindex={2}
										{...getResizeProps('priority', 'Prioridad')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="priority"
										size="xxSmall"
									>
										Prioridad
									</TableHead>
									<TableHead
										className="@t-md:table-cell hidden"
										aria-colindex={3}
										{...getResizeProps('roleId', 'Rol')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="roleId"
										size="small"
									>
										Rol
									</TableHead>
									<TableHead
										aria-colindex={4}
										className="@t-sm:table-cell hidden"
										{...getResizeProps('unidadId', 'Unidad Organizativa')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="unidadId"
										size="large"
									>
										Unidad Organizativa
									</TableHead>

									<TableHead
										className="@t-1sm:table-cell hidden"
										aria-colindex={5}
										{...getResizeProps('cargoId', 'Cargo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="cargoId"
										size="medium"
									>
										Cargo
									</TableHead>
									<TableHead
										className="@t-1xl:table-cell hidden"
										aria-colindex={6}
										{...getResizeProps('permissionGroup', 'Grupo de permisos')}
										size="xxLarge"
									>
										Grupo de permisos
									</TableHead>
									<TableHead aria-colindex={7} stickyRight size="xSmall" width={84}>
										{/* <span className="sr-only">Acciones</span> */}
										Acciones
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{accessPolicies !== undefined && (
										<AccessPolicyTable
											isError={isError}
											accessPolicies={accessPolicies.data}
										/>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{accessPolicies && !isLoading && !isError && (
					<PaginationBar
						registerOptions={AccessPolicyGetByCriteria.pageSizeOptions}
						totalPages={accessPolicies?.info?.totalPage}
						total={accessPolicies?.info?.total}
						currentPage={accessPolicies?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	}
)

AccessPolicyTableWrapper.displayName = 'AccessPolicyTableWrapper'
