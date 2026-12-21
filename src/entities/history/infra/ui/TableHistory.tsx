import { lazy, memo, Suspense } from 'react'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import { getHistoryActionText } from './getHistoryActionText'
import { getHistoryActionColor } from './getHistoryActionColor'
import { resolveHistoryEntitySummary, resolveHistoryUserName } from '../../lib/historyEntityHelpers'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'

const DetailHistoryModal = lazy(() =>
	import('./DetailHistoryModal').then(m => ({ default: m.DetailHistoryModal }))
)
const Tag = lazy(() => import('@/shared/ui/Tag').then(m => ({ default: m.Tag })))

const TableCell = lazy(() =>
	import('@/shared/ui/Table/TableCell').then(m => ({ default: m.TableCell }))
)
const TableRow = lazy(() =>
	import('@/shared/ui/Table/TableRow').then(m => ({ default: m.TableRow }))
)
const TableCellOpenIcon = lazy(() =>
	import('@/shared/ui/Table/TableCellOpenIcon').then(m => ({ default: m.TableCellOpenIcon }))
)
const TableCellError = lazy(() =>
	import('@/shared/ui/Table/TableCellError').then(m => ({ default: m.TableCellError }))
)
const TableCellEmpty = lazy(() =>
	import('@/shared/ui/Table/TableCellEmpty').then(m => ({ default: m.TableCellEmpty }))
)
const Dialog = lazy(() => import('@/shared/ui/Modal/Modal').then(m => ({ default: m.Dialog })))
interface TableHistoryProps {
	histories?: HistoryDto[]
	isError: boolean
}

/**
 * `TableHistory` is a memoized component that renders a table of history records.
 * It handles displaying loading states, error states, empty states, and individual history rows
 * with expandable details.
 */
export const TableHistory = memo(({ histories, isError }: TableHistoryProps) => {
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
						<TableCell aria-colindex={1} size="medium" value={authorName}>
							{authorName}
						</TableCell>
						<TableCell aria-colindex={2} size="small" className="hidden md:table-cell">
							<Tag
								color="white"
								iconText={getHistoryActionText(history.action)}
								backgroundColor={getHistoryActionColor(history.action)}
								option="tiny"
							/>
						</TableCell>
						<TableCell
							aria-colindex={3}
							className="hidden lg:table-cell"
							size="small"
							value={summary.categoryOrSubLabel}
						>
							{summary.categoryOrSubLabel}
						</TableCell>
						<TableCell aria-colindex={4} size="small" value={summary.targetLabel}>
							{summary.targetLabel}
						</TableCell>
						<TableCell
							aria-colindex={5}
							size="small"
							value={relativeTime}
							className="hidden lg:table-cell"
						>
							{relativeTime}
						</TableCell>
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
