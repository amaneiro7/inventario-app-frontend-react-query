import { lazy, memo, Suspense } from 'react'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import { getHistoryActionText } from './getHistoryActionText'
import { getHistoryActionColor } from './getHistoryActionColor'
import { resolveHistoryEntitySummary, resolveHistoryUserName } from '../../lib/historyEntityHelpers'
import { Tag } from '@/shared/ui/Tag'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'

const DetailHistoryModal = lazy(() =>
	import('./DetailHistoryModal').then(m => ({ default: m.DetailHistoryModal }))
)
interface TableHistoryProps {
	histories?: HistoryDto[]
	isError: boolean
	isColumnVisible?: (id: string) => boolean
}

/**
 * `TableHistory` is a memoized component that renders a table of history records.
 * It handles displaying loading states, error states, empty states, and individual history rows
 * with expandable details.
 */
export const TableHistory = memo(({ histories, isError, isColumnVisible }: TableHistoryProps) => {
	const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)
	const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
		useTableGenericDeviceBody<HistoryDto>()

	if (isError) {
		return <TableCellError />
	}
	if (histories && histories.length === 0) {
		return <TableCellEmpty />
	}

	return (
		<>
			{histories?.map(history => {
				const relativeTime = `${new Date(
					history.updatedAt || history.createdAt
				).toLocaleDateString()} (${getRelativeTime(history.updatedAt || history.createdAt)})`
				const authorName = resolveHistoryUserName(history)
				const summary = resolveHistoryEntitySummary(history)

				return (
					<TableRow key={history.id}>
						{showCol('userId') && (
							<TableCell aria-colindex={1} size="medium" value={authorName}>
								{authorName}
							</TableCell>
						)}
						{showCol('action') && (
							<TableCell aria-colindex={2} size="small" className="@t-md:table-cell hidden">
								<Tag
									color="white"
									iconText={getHistoryActionText(history.action)}
									backgroundColor={getHistoryActionColor(history.action)}
									option="tiny"
								/>
							</TableCell>
						)}
						{showCol('categoryId') && (
							<TableCell
								aria-colindex={3}
								className="@t-lg:table-cell hidden"
								size="small"
								value={summary.categoryOrSubLabel}
							>
								{summary.categoryOrSubLabel}
							</TableCell>
						)}
						{showCol('serial') && (
							<TableCell aria-colindex={4} size="small" value={summary.targetLabel}>
								<span className="inline-flex flex-wrap items-center gap-1.5">
									<span>{summary.targetLabel}</span>
									{!summary.targetExists && (
										<span className="inline-flex items-center rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
											(Eliminado)
										</span>
									)}
								</span>
								{summary.subLabel && (
									<span className="text-muted-foreground block text-xs">
										{summary.subLabel}
									</span>
								)}
							</TableCell>
						)}
						{showCol('updatedAt') && (
							<TableCell
								aria-colindex={5}
								size="small"
								value={relativeTime}
								className="@t-lg:table-cell hidden"
							>
								{relativeTime}
							</TableCell>
						)}
						<TableCellOpenIcon index={6} onClick={() => handleViewDetails(history)} />
					</TableRow>
				)
			})}
			<Dialog ref={dialogRef}>
				{selectedDevice && (
					<Suspense>
						<DetailHistoryModal onClose={handleCloseModal} history={selectedDevice} />
					</Suspense>
				)}
			</Dialog>
		</>
	)
})
