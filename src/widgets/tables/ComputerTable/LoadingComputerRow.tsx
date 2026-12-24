import { Skeleton } from '@/shared/ui/skeletons/Skeleton'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableRow } from '@/shared/ui/Table/TableRow'

export const LoadingComputerRow = ({
	isColumnVisible
}: {
	isColumnVisible?: (id: string) => boolean
}) => {
	const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)

	return (
		<TableRow>
			<TableCell aria-colindex={1} size="xxSmall" align="center" className="px-2">
				<Skeleton className="mx-auto h-4 w-4" />
			</TableCell>
			{showCol('employeeId') && (
				<TableCell aria-colindex={2} size="small">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('locationId') && (
				<TableCell aria-colindex={3} size="xLarge" className="@t-xl:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('ipAddress') && (
				<TableCell aria-colindex={4} size="small">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('serial') && (
				<TableCell aria-colindex={5} size="small" className="@t-md:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('categoryId') && (
				<TableCell aria-colindex={6} size="small" className="@t-1xl:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('brandId') && (
				<TableCell aria-colindex={7} size="small" className="@t-lg:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('modelId') && (
				<TableCell aria-colindex={8} size="xLarge" className="@t-sm:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('computerName') && (
				<TableCell aria-colindex={9} size="small" className="@t-lg:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('operatingSystemId') && (
				<TableCell aria-colindex={10} size="medium" className="@t-2xl:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('observation') && (
				<TableCell aria-colindex={11} size="medium" className="@t-3xl:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			<TableCellOpenIcon index={12} />
		</TableRow>
	)
}
