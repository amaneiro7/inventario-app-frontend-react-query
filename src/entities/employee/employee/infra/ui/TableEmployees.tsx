import { lazy, memo, Suspense } from 'react'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { formatearTelefono } from '@/shared/lib/utils/formatearTelefono'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'

const DetailsEmployeeModal = lazy(() =>
	import('./DetailsEmployeeModal').then(m => ({ default: m.DetailsEmployeeModal }))
)
interface TableEmployeesProps {
	employees?: EmployeeDto[]
	isError: boolean
	isColumnVisible?: (id: string) => boolean
}

/**
 * `TableEmployees` is a memoized component that renders a table of employee data.
 * It handles displaying loading states, error states, empty states, and individual employee rows
 * with expandable details.
 */
export const TableEmployees = memo(({ employees, isError, isColumnVisible }: TableEmployeesProps) => {
	const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)
	const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
		useTableGenericDeviceBody<EmployeeDto>()
	if (isError) {
		return <TableCellError />
	}
	if (employees && employees.length === 0) {
		return <TableCellEmpty />
	}

	return (
		<>
			{employees?.map(employee => (
				<TableRow key={employee.id}>
					{showCol('employeeCode') && (
						<TableCell
							className="@t-xl:table-cell hidden"
							aria-colindex={1}
							size="xxSmall"
							value={employee?.employeeCode ?? ''}
						>
							{employee?.employeeCode ?? ''}
						</TableCell>
					)}

					{showCol('userName') && (
						<TableCell aria-colindex={2} size="small" value={employee?.userName}>
							{employee?.userName}
						</TableCell>
					)}

					{showCol('name') && (
						<TableCell
							className="@t-1md:table-cell hidden"
							aria-colindex={3}
							size="small"
							value={employee?.name ?? ''}
						>
							{employee?.name ?? ''}
						</TableCell>
					)}

					{showCol('lastName') && (
						<TableCell
							className="@t-1md:table-cell hidden"
							aria-colindex={4}
							size="small"
							value={employee?.lastName ?? ''}
						>
							{employee?.lastName ?? ''}
						</TableCell>
					)}

					{showCol('unidadId') && (
						<TableCell
							className="@t-lg:table-cell hidden"
							aria-colindex={5}
							size="xLarge"
							value={employee?.unidad?.name ?? ''}
						>
							{employee?.unidad?.name ?? ''}
						</TableCell>
					)}

					{showCol('cargoId') && (
						<TableCell
							className="@t-xl:table-cell hidden"
							aria-colindex={6}
							size="xLarge"
							value={employee?.cargo?.name ?? ''}
						>
							{employee?.cargo?.name ?? ''}
						</TableCell>
					)}

					{showCol('phone') && (
						<TableCell
							aria-colindex={7}
							size="small"
							value={employee.phone ? formatearTelefono(employee?.phone[0]) : ''}
						>
							{employee.phone ? formatearTelefono(employee?.phone[0]) : ''}
						</TableCell>
					)}

					{showCol('extension') && (
						<TableCell
							aria-colindex={8}
							size="small"
							value={employee.extension ? formatearTelefono(employee?.extension[0]) : ''}
						>
							{employee.extension ? formatearTelefono(employee?.extension[0]) : ''}
						</TableCell>
					)}

					<TableCellOpenIcon index={9} onClick={() => handleViewDetails(employee)} />
				</TableRow>
			))}
			<Dialog ref={dialogRef}>
				{selectedDevice && (
					<Suspense>
						<DetailsEmployeeModal
							onClose={handleCloseModal}
							employee={selectedDevice}
						/>
					</Suspense>
				)}
			</Dialog>
		</>
	)
})
