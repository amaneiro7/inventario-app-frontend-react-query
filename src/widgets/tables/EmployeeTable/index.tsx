import { lazy, memo, Suspense, useMemo } from 'react'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { EmployeeGetByCriteria } from '@/entities/employee/employee/application/EmployeeGetByCriteria'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { EmployeeTableLoading } from './EmployeeTableLoading'
import { type EmployeeFilters } from '@/entities/employee/employee/application/createEmployeeQueryParams'

const EMPLOYEE_TABLE_DEFAULT_WIDTHS = {
	employeeCode: 96,
	userName: 120,
	name: 130,
	lastName: 130,
	unidadId: 210,
	cargoId: 210,
	phone: 120,
	extension: 112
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

interface TableEmployeeWrapperProps {
	query: EmployeeFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

const TableEmployees = lazy(() =>
	import('@/entities/employee/employee/infra/ui/TableEmployees').then(m => ({
		default: m.TableEmployees
	}))
)

export const TableEmployeeWrapper = memo(function ({
	query,
	handlePageSize,
	handlePageClick,
	handleSort
}: TableEmployeeWrapperProps) {
	const { data: employees, isLoading, isError } = useGetAllEmployees(query)
	const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
		storageKey: 'employee-table-column-widths-v1',
		defaultWidths: EMPLOYEE_TABLE_DEFAULT_WIDTHS
	})

	const SkeletonFallback = useMemo(() => {
		return Array.from({
			length: query.pageSize ?? EmployeeGetByCriteria.defaultPageSize
		}).map((_, index) => <EmployeeTableLoading key={`loader-${index}`} />)
	}, [query.pageSize])

	return (
		<>
			<TablePageWrapper>
				<TabsNav
					isLoading={isLoading}
					total={employees?.info?.total}
					pageSize={query.pageSize}
					pageNumber={query.pageNumber}
					defaultPageSize={EmployeeGetByCriteria.defaultPageSize}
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
									{...getResizeProps('employeeCode', 'Cod. Empleado')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="employeeCode"
									size="xxSmall"
									className="hidden xl:table-cell"
								>
									Cod. Empleado
								</TableHead>
								<TableHead
									aria-colindex={2}
									{...getResizeProps('userName', 'Usuario')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="userName"
									size="small"
								>
									Usuario
								</TableHead>
								<TableHead
									aria-colindex={3}
									{...getResizeProps('name', 'Nombres')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="name"
									size="small"
									className="1md:table-cell hidden"
								>
									Nombres
								</TableHead>
								<TableHead
									aria-colindex={4}
									{...getResizeProps('lastName', 'Apellidos')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="lastName"
									size="small"
									className="1md:table-cell hidden"
								>
									Apellidos
								</TableHead>
								<TableHead
									aria-colindex={5}
									{...getResizeProps('unidadId', 'Unidad Organizativa')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="unidadId"
									size="xLarge"
									className="hidden lg:table-cell"
								>
									Unidad Organizativa
								</TableHead>
								<TableHead
									aria-colindex={6}
									{...getResizeProps('cargoId', 'Cargo')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="cargoId"
									size="xLarge"
									className="hidden xl:table-cell"
								>
									Cargo
								</TableHead>
								<TableHead
									aria-colindex={7}
									{...getResizeProps('phone', 'Teléfono')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="phone"
									size="small"
								>
									Teléfono
								</TableHead>
								<TableHead
									aria-colindex={8}
									{...getResizeProps('extension', 'Extensión')}
									handleSort={eventManager(handleSort)}
									orderBy={query.orderBy}
									orderType={query.orderType}
									orderByField="extension"
									size="small"
								>
									Extensión
								</TableHead>
								<TableHead aria-colindex={9} isTab size="xSmall" width={64}>
									<span className="sr-only">Acciones</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<>
								{isLoading && SkeletonFallback}

								{employees !== undefined && (
									<Suspense fallback={SkeletonFallback}>
										<TableEmployees isError={isError} employees={employees.data} />
									</Suspense>
								)}
							</>
						</TableBody>
					</Table>
				</div>
			</TablePageWrapper>
			{employees && !isLoading && !isError && (
				<PaginationBar
					registerOptions={EmployeeGetByCriteria.pageSizeOptions}
					totalPages={employees?.info?.totalPage}
					total={employees?.info?.total}
					currentPage={employees?.info?.page}
					pageSize={query.pageSize}
					handlePageClick={handlePageClick}
					handlePageSize={handlePageSize}
				/>
			)}
		</>
	)
})
