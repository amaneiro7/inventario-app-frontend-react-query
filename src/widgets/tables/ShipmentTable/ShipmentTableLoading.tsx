import { Skeleton } from '@/shared/ui/skeletons/Skeleton'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableRow } from '@/shared/ui/Table/TableRow'

export const ShipmentTableLoading = ({
	isColumnVisible
}: {
	isColumnVisible?: (id: string) => boolean
}) => {
	const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)

	return (
		<TableRow>
			{showCol('shipmentCode') && (
				<TableCell aria-colindex={1} size="small">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('status') && (
				<TableCell aria-colindex={2} size="xSmall" className="@t-xs:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('sentBy') && (
				<TableCell aria-colindex={3} size="small" className="@t-2xl:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('origin') && (
				<TableCell aria-colindex={4} size="large" className="@t-1xl:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('destination') && (
				<TableCell aria-colindex={5} size="large" className="@t-1md:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('reason') && (
				<TableCell aria-colindex={6} size="xSmall" className="@t-lg:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('deviceCount') && (
				<TableCell aria-colindex={7} size="xSmall" className="@t-2lg:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('shipmentDate') && (
				<TableCell aria-colindex={8} size="small" className="@t-md:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('deliveryDate') && (
				<TableCell aria-colindex={9} size="small" className="@t-1md:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			<TableCellOpenIcon index={11} />
		</TableRow>
	)
}
