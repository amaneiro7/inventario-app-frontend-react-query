import { Link } from 'react-router-dom'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import {
	resolveTodoUserLabel,
	TODO_PRIORITY_BADGE_VARIANT,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	TODO_VISIBILITY_BADGE_VARIANT,
	TODO_VISIBILITY_LABELS,
	type TodoDto
} from '@/entities/todo/domain/todo.types'
import { Badge } from '@/shared/ui/Badge'
import Button, { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'

interface TodoTasksTableProps {
	rows: TodoDto[]
	total: number
	totalPages: number
	pageNumber: number
	pageSize: number
	isLoading: boolean
	isError: boolean
	isFetching: boolean
	isStaleData: boolean
	isClaimPending: boolean
	canClaim: boolean
	canReadDetail: boolean
	canUpdate: boolean
	canDelete: boolean
	onClaim: (todoId: string) => void
	onViewDetail: (todoId: string) => void
	onEdit: (todo: TodoDto) => void
	onDelete: (todo: TodoDto) => void
	onPageChange: (page: number) => void
	onPageSizeChange: (pageSize: number) => void
}

export function TodoTasksTable({
	rows,
	total,
	totalPages,
	pageNumber,
	pageSize,
	isLoading,
	isError,
	isFetching,
	isStaleData,
	isClaimPending,
	canClaim,
	canReadDetail,
	canUpdate,
	canDelete,
	onClaim,
	onViewDetail,
	onEdit,
	onDelete,
	onPageChange,
	onPageSizeChange
}: TodoTasksTableProps) {
	return (
		<>
			<TablePageWrapper>
				<TableScrollContainer
					isFetching={isFetching}
					isStaleData={isStaleData}
					className="border-border/70 bg-card rounded-xl border shadow-xs"
				>
					<Table className="w-full" isFetching={isStaleData}>
						<TableHeader>
							<TableRow>
								<TableHead size="xLarge">Tarea</TableHead>
								<TableHead size="small">Prioridad</TableHead>
								<TableHead size="small">Estado</TableHead>
								<TableHead size="small">Visibilidad</TableHead>
								<TableHead size="large">Responsable / Unidad</TableHead>
								<TableHead size="small">Fecha límite</TableHead>
								<TableHead size="large" stickyRight className="text-right">
									Acciones
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({ length: 5 }).map((_, index) => (
									<TableRow key={`todo-sk-${index}`}>
										<TableCell size="auto" colSpan={7}>
											<div className="bg-muted h-4 w-full animate-pulse rounded" />
										</TableCell>
									</TableRow>
								))
							) : isError ? (
								<TableCellError />
							) : rows.length === 0 ? (
								<TableCellEmpty />
							) : (
								rows.map(todo => {
									const isClaimable =
										todo.visibility === 'equipo' && !todo.assignedTo && canClaim
									const isAntivirusAlert = todo.title.startsWith('[Antivirus]')
									const linkedDeviceId = todo.device?.id ?? todo.deviceId
									return (
										<TableRow
											key={todo.id}
											className={
												isAntivirusAlert
													? 'bg-amber-500/5 hover:bg-amber-500/10'
													: undefined
											}
										>
											<TableCell
												size="xLarge"
												className="py-1.5 whitespace-normal"
											>
												<div className="flex flex-wrap items-center gap-1.5">
													{todo.visibility === 'privada' && (
														<Icon
															name="lockIcon"
															aria-hidden="true"
															className="text-muted-foreground h-3.5 w-3.5 shrink-0"
														/>
													)}
													{isAntivirusAlert && (
														<Badge variant="warning-soft" size="sm">
															Antivirus
														</Badge>
													)}
													<span className="font-semibold">
														{todo.title}
													</span>
												</div>
												{(todo.device ||
													linkedDeviceId ||
													todo.location ||
													todo.batch ||
													isAntivirusAlert) && (
													<div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
														{(todo.device?.computer?.computerName ||
															todo.device?.serial) && (
															<span>
																{todo.device?.computer
																	?.computerName ||
																	todo.device?.serial}
															</span>
														)}
														{todo.location?.name && (
															<span>· {todo.location.name}</span>
														)}
														{todo.batch && (
															<span>· Lote: {todo.batch.name}</span>
														)}
														{linkedDeviceId && (
															<Link
																to={`/device/${linkedDeviceId}`}
																className="text-azul dark:text-azul-300 font-medium hover:underline"
															>
																Ver equipo
															</Link>
														)}
														{isAntivirusAlert && (
															<Link
																to="/software?tab=pending-antivirus"
																className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
															>
																Registrar antivirus
															</Link>
														)}
													</div>
												)}
											</TableCell>
											<TableCell size="small">
												<Badge
													variant={
														TODO_PRIORITY_BADGE_VARIANT[
															todo.priority
														] ?? 'neutral'
													}
													size="sm"
												>
													{TODO_PRIORITY_LABELS[todo.priority] ??
														todo.priority}
												</Badge>
											</TableCell>
											<TableCell size="small">
												<Badge
													variant={
														TODO_STATUS_BADGE_VARIANT[todo.status] ??
														'neutral'
													}
													size="sm"
												>
													{TODO_STATUS_LABELS[todo.status] ?? todo.status}
												</Badge>
											</TableCell>
											<TableCell size="small">
												<Badge
													variant={
														TODO_VISIBILITY_BADGE_VARIANT[
															todo.visibility
														] ?? 'neutral'
													}
													size="sm"
												>
													{TODO_VISIBILITY_LABELS[todo.visibility] ??
														todo.visibility}
												</Badge>
											</TableCell>
											<TableCell
												size="large"
												className="py-1 whitespace-normal"
											>
												<div className="text-xs font-medium">
													{todo.visibility === 'privada'
														? 'Solo tú'
														: resolveTodoUserLabel(
																todo.assignedUser,
																todo.assignedTo
															)}
												</div>
												{todo.unidad && (
													<div className="text-muted-foreground text-[11px]">
														{todo.unidad.name}
													</div>
												)}
											</TableCell>
											<TableCell size="small" className="text-xs">
												{formatIsoDate(todo.dueDate)}
											</TableCell>
											<TableCell
												size="large"
												align="right"
												stickyRight
												className="pe-2"
											>
												<div className="flex flex-wrap items-center justify-end gap-1">
													{isClaimable && (
														<Button
															type="button"
															color="primary"
															size="content"
															buttonSize="small"
															disabled={isClaimPending}
															text="Tomar tarea"
															onClick={() => onClaim(todo.id)}
														/>
													)}
													{canReadDetail && (
														<IconButton
															label={`Ver detalle de ${todo.title}`}
															size="sm"
															color="ghost"
															onClick={() => onViewDetail(todo.id)}
															className="text-foreground hover:bg-muted border-transparent"
															icon={
																<Icon
																	name="eye"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
													{canUpdate && (
														<IconButton
															label={`Editar ${todo.title}`}
															size="sm"
															color="ghost"
															onClick={() => onEdit(todo)}
															className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
															icon={
																<Icon
																	name="edit"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
													{canDelete && (
														<IconButton
															label={`Eliminar ${todo.title}`}
															size="sm"
															color="ghost"
															onClick={() => onDelete(todo)}
															className="text-rojo hover:bg-rojo/10 border-transparent"
															icon={
																<Icon
																	name="trash"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
												</div>
											</TableCell>
										</TableRow>
									)
								})
							)}
						</TableBody>
					</Table>
				</TableScrollContainer>
			</TablePageWrapper>

			<PaginationBar
				total={total}
				currentPage={pageNumber}
				totalPages={totalPages}
				pageSize={pageSize}
				registerOptions={[10, 25, 50]}
				handlePageClick={({ selected }) => onPageChange(selected + 1)}
				handlePageSize={onPageSizeChange}
			/>
		</>
	)
}
