import { memo, useMemo } from 'react'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { EmployeeGetByCriteria } from '@/entities/employee/employee/application/EmployeeGetByCriteria'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableColumnVisibilityMenu } from '@/shared/ui/Table/TableColumnVisibilityMenu'
import { TableExportCsvButton } from '@/shared/ui/Table/TableExportCsvButton'
import { useTableColumnVisibility } from '@/shared/lib/hooks/useTableColumnVisibility'
import { downloadRowsAsCsv, type CsvColumn } from '@/shared/lib/utils/exportToCsv'
import { formatearTelefono } from '@/shared/lib/utils/formatearTelefono'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { EmployeeTableLoading } from './EmployeeTableLoading'
import { type EmployeeFilters } from '@/entities/employee/employee/application/createEmployeeQueryParams'

const EMPLOYEE_TABLE_COLUMNS = [
	{ id: 'employeeCode', label: 'Cod. Empleado' },
	{ id: 'userName', label: 'Usuario', alwaysVisible: true },
	{ id: 'name', label: 'Nombres' },
	{ id: 'lastName', label: 'Apellidos' },
	{ id: 'unidadId', label: 'Unidad Organizativa' },
	{ id: 'cargoId', label: 'Cargo' },
	{ id: 'phone', label: 'Teléfono' },
	{ id: 'extension', label: 'Extensión' }
] as const

const EMPLOYEE_CSV_COLUMNS: readonly CsvColumn<EmployeeDto>[] = [
	{ header: 'Cod. Empleado', getValue: row => row.employeeCode ?? '' },
	{ header: 'Usuario', getValue: row => row.userName ?? '' },
	{ header: 'Nombres', getValue: row => row.name ?? '' },
	{ header: 'Apellidos', getValue: row => row.lastName ?? '' },
	{ header: 'Unidad Organizativa', getValue: row => row.unidad?.name ?? '' },
	{ header: 'Cargo', getValue: row => row.cargo?.name ?? '' },
	{
		header: 'Teléfono',
		getValue: row => (row.phone?.[0] ? formatearTelefono(row.phone[0]) : '')
	},
	{
		header: 'Extensión',
		getValue: row => (row.extension?.[0] ? formatearTelefono(row.extension[0]) : '')
	}
]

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

import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TableEmployees } from '@/entities/employee/employee/infra/ui/TableEmployees'

interface TableEmployeeWrapperProps {
	query: EmployeeFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
}

export const TableEmployeeWrapper = memo(function ({
	query,
	handlePageSize,
	handlePageClick,
	handleSort
}: TableEmployeeWrapperProps) {
	const { data: employees, isLoading, isFetching, isPlaceholderData, isError } =
		useGetAllEmployees(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
		storageKey: 'employee-table-column-widths-v1',
		defaultWidths: EMPLOYEE_TABLE_DEFAULT_WIDTHS
	})
	const {
		columns: visibilityColumns,
		isColumnVisible,
		toggleColumn,
		resetColumns,
		hiddenCount
	} = useTableColumnVisibility({
		storageKey: 'employee-table-v1',
		columns: EMPLOYEE_TABLE_COLUMNS
	})

	const handleExportVisibleCsv = () => {
		downloadRowsAsCsv({
			rows: employees?.data ?? [],
			columns: EMPLOYEE_CSV_COLUMNS,
			filenamePrefix: 'empleados'
		})
	}

	const SkeletonFallback = useMemo(() => {
		return Array.from({
			length: query.pageSize ?? EmployeeGetByCriteria.defaultPageSize
		}).map((_, index) => (
			<EmployeeTableLoading key={`loader-${index}`} isColumnVisible={isColumnVisible} />
		))
	}, [query.pageSize, isColumnVisible])

	return (
		<>
			<TablePageWrapper>
				<TabsNav
					isLoading={isLoading}
					isFetching={isRefreshing}
					total={employees?.info?.total}
					pageSize={query.pageSize}
					pageNumber={query.pageNumber}
					defaultPageSize={EmployeeGetByCriteria.defaultPageSize}
					actions={
						<>
							<TableExportCsvButton
								disabled={!employees?.data?.length}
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
								{isColumnVisible('employeeCode') && (
									<TableHead
										aria-colindex={1}
										{...getResizeProps('employeeCode', 'Cod. Empleado')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="employeeCode"
										size="xxSmall"
										className="@t-xl:table-cell hidden"
									>
										Cod. Empleado
									</TableHead>
								)}
								{isColumnVisible('userName') && (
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
								)}
								{isColumnVisible('name') && (
									<TableHead
										aria-colindex={3}
										{...getResizeProps('name', 'Nombres')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="name"
										size="small"
										className="@t-1md:table-cell hidden"
									>
										Nombres
									</TableHead>
								)}
								{isColumnVisible('lastName') && (
									<TableHead
										aria-colindex={4}
										{...getResizeProps('lastName', 'Apellidos')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastName"
										size="small"
										className="@t-1md:table-cell hidden"
									>
										Apellidos
									</TableHead>
								)}
								{isColumnVisible('unidadId') && (
									<TableHead
										aria-colindex={5}
										{...getResizeProps('unidadId', 'Unidad Organizativa')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="unidadId"
										size="xLarge"
										className="@t-lg:table-cell hidden"
									>
										Unidad Organizativa
									</TableHead>
								)}
								{isColumnVisible('cargoId') && (
									<TableHead
										aria-colindex={6}
										{...getResizeProps('cargoId', 'Cargo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="cargoId"
										size="xLarge"
										className="@t-xl:table-cell hidden"
									>
										Cargo
									</TableHead>
								)}
								{isColumnVisible('phone') && (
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
								)}
								{isColumnVisible('extension') && (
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
								)}
								<TableHead aria-colindex={9} isTab stickyRight size="xSmall" width={64}>
									<span className="sr-only">Acciones</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<>
								{isLoading && SkeletonFallback}

								{employees !== undefined && (
									<TableEmployees
										isError={isError}
										employees={employees.data}
										isColumnVisible={isColumnVisible}
									/>
								)}
							</>
						</TableBody>
					</Table>
				</TableScrollContainer>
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
