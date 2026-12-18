import { lazy, memo, Suspense, useMemo } from 'react'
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

const AccessPolicyTable = lazy(() =>
	import('./AccessPolicyTable').then(m => ({ default: m.AccessPolicyTable }))
)
interface TableAccessPolicyWrapperProps {
	query: AccessPolicyFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const AccessPolicyTableWrapper = memo(
	({ handlePageClick, handlePageSize, handleSort, query }: TableAccessPolicyWrapperProps) => {
		const { data: accessPolicies, isError, isLoading } = useGetAllAccessPolicies(query)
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

					<div className="w-full overflow-x-auto rounded-lg">
						<Table resizable>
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
										className="1md:table-cell hidden"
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
										className="hidden md:table-cell"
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
										className="hidden sm:table-cell"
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
										className="1sm:table-cell hidden"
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
										className="1xl:table-cell hidden"
										aria-colindex={6}
										{...getResizeProps('permissionGroup', 'Grupo de permisos')}
										size="xxLarge"
									>
										Grupo de permisos
									</TableHead>
									<TableHead aria-colindex={7} size="xSmall" width={84}>
										{/* <span className="sr-only">Acciones</span> */}
										Acciones
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{accessPolicies !== undefined && (
										<Suspense fallback={SkeletonFallback}>
											<AccessPolicyTable
												isError={isError}
												accessPolicies={accessPolicies.data}
											/>
										</Suspense>
									)}
								</>
							</TableBody>
						</Table>
					</div>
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
