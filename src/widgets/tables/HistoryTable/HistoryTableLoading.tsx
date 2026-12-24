import { Skeleton } from '@/shared/ui/skeletons/Skeleton'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableRow } from '@/shared/ui/Table/TableRow'

export const HistoryTableLoading = ({
	isColumnVisible
}: {
	isColumnVisible?: (id: string) => boolean
}) => {
	const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)

	return (
		<TableRow>
			{showCol('userId') && (
				<TableCell aria-colindex={1} size="medium">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('action') && (
				<TableCell aria-colindex={2} size="small" className="@t-md:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('categoryId') && (
				<TableCell aria-colindex={3} size="small" className="@t-lg:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('serial') && (
				<TableCell aria-colindex={4} size="small">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			{showCol('updatedAt') && (
				<TableCell aria-colindex={5} size="small" className="@t-lg:table-cell hidden">
					<Skeleton className="h-4 w-full" />
				</TableCell>
			)}
			<TableCellOpenIcon index={6} />
		</TableRow>
	)
}
