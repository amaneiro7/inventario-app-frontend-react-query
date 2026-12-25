import { useId, useRef, useState } from 'react'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import {
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	type TodoBatchDto
} from '@/entities/todo/domain/todo.types'
import {
	useTodoBatchDetail,
	useTodoBatchesList
} from '@/entities/todo/infra/useTodoQueries'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button, { IconButton } from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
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
import Typography from '@/shared/ui/Typography'

interface TodoBatchesPanelProps {
	canCreateBulk: boolean
	onOpenBulkModal: () => void
}

export function TodoBatchesPanel({
	canCreateBulk,
	onOpenBulkModal
}: TodoBatchesPanelProps) {
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)
	const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null)
	const detailDialogRef = useRef<ModalRef>(null)
	const detailTitleId = useId()

	const batchesQuery = useTodoBatchesList({ pageNumber, pageSize })
	const isBatchesRefreshing = Boolean(batchesQuery.isFetching && !batchesQuery.isLoading)
	const isBatchesStaleData = Boolean(isBatchesRefreshing && batchesQuery.isPlaceholderData)
	const batchDetailQuery = useTodoBatchDetail(
		selectedBatchId ?? undefined,
		Boolean(selectedBatchId)
	)

	const rows = batchesQuery.data?.data ?? []
	const total = batchesQuery.data?.info?.total ?? 0
	const totalPages = batchesQuery.data?.info?.totalPage ?? 1
	const batchDetail: TodoBatchDto | undefined = batchDetailQuery.data

	return (
		<div className="space-y-4">
			<DetailsBoxWrapper className="gap-3">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<Typography variant="h4">Lotes Masivos de Tareas</Typography>
						<Typography variant="p" option="small" className="text-muted-foreground">
							Seguimiento de despliegues generados por selección de equipos o carga
							Excel.
						</Typography>
					</div>
					{canCreateBulk && (
						<Button
							type="button"
							color="primary"
							size="content"
							buttonSize="medium"
							text="Nuevo lote masivo"
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
							onClick={onOpenBulkModal}
						/>
					)}
				</div>
			</DetailsBoxWrapper>

			{batchesQuery.isError && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">No se pudieron cargar los lotes</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>Ocurrió un error al consultar el historial de lotes masivos.</span>
						<Button
							type="button"
							color="blancoRed"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={() => {
								void batchesQuery.refetch()
							}}
						/>
					</AlertDescription>
				</Alert>
			)}

			<TablePageWrapper>
				<TableScrollContainer
					isFetching={isBatchesRefreshing}
					isStaleData={isBatchesStaleData}
					className="border-border/70 bg-card rounded-xl border shadow-xs"
				>
					<Table className="w-full" isFetching={isBatchesStaleData}>
						<TableHeader>
							<TableRow>
								<TableHead size="xLarge">Lote / Descripción</TableHead>
								<TableHead size="small">Origen</TableHead>
								<TableHead size="medium">Progreso</TableHead>
								<TableHead size="small">Creación</TableHead>
								<TableHead size="small" stickyRight className="text-right">
									Acciones
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{batchesQuery.isLoading ? (
								Array.from({ length: 4 }).map((_, index) => (
									<TableRow key={`batch-sk-${index}`}>
										<TableCell size="auto" colSpan={5}>
											<div className="bg-muted h-4 w-full animate-pulse rounded" />
										</TableCell>
									</TableRow>
								))
							) : batchesQuery.isError ? (
								<TableCellError />
							) : rows.length === 0 ? (
								<TableCellEmpty />
							) : (
								rows.map(batch => {
									const totalTasks = batch.totalCount ?? 0
									const doneTasks = batch.completedCount ?? 0
									const percent =
										batch.progressPercent ??
										(totalTasks > 0
											? Math.round((doneTasks / totalTasks) * 100)
											: 0)
									return (
										<TableRow key={batch.id}>
											<TableCell size="xLarge" className="whitespace-normal py-1.5">
												<div className="font-semibold">{batch.name}</div>
												{batch.description && (
													<div className="text-muted-foreground text-xs">
														{batch.description}
													</div>
												)}
											</TableCell>
											<TableCell size="small">
												<Badge variant="outline" size="sm">
													{batch.sourceType || 'BULK'}
												</Badge>
											</TableCell>
											<TableCell size="medium">
												<div className="space-y-1">
													<div className="flex items-center justify-between text-[11px]">
														<span className="font-mono font-semibold">
															{doneTasks} / {totalTasks}
														</span>
														<span className="text-muted-foreground">
															{percent}%
														</span>
													</div>
													<div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
														<div
															className="bg-azul h-full transition-all"
															style={{ width: `${percent}%` }}
														/>
													</div>
												</div>
											</TableCell>
											<TableCell size="small" className="text-xs">
												{formatIsoDate(batch.createdAt)}
											</TableCell>
											<TableCell
												size="small"
												align="right"
												stickyRight
												className="pe-2"
											>
												<Button
													type="button"
													color="blanco"
													size="content"
													buttonSize="small"
													text="Ver progreso"
													onClick={() => setSelectedBatchId(batch.id)}
												/>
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
				handlePageClick={({ selected }) => setPageNumber(selected + 1)}
				handlePageSize={nextSize => {
					setPageSize(nextSize)
					setPageNumber(1)
				}}
			/>

			<Dialog
				ref={detailDialogRef}
				open={Boolean(selectedBatchId)}
				onOpenChange={open => {
					if (!open) setSelectedBatchId(null)
				}}
				size="lg"
				ariaLabelledBy={detailTitleId}
			>
				<div className="bg-azul flex items-start justify-between gap-4 rounded-t-xl px-5 py-4 text-white dark:bg-slate-900">
					<div>
						<Typography id={detailTitleId} variant="h3" color="white">
							{batchDetail?.name ?? 'Progreso del lote'}
						</Typography>
						{batchDetail?.description && (
							<p className="mt-0.5 text-xs text-white/80">
								{batchDetail.description}
							</p>
						)}
					</div>
					<IconButton
						label="Cerrar detalle de lote"
						size="sm"
						color="ghost"
						onClick={() => setSelectedBatchId(null)}
						className="border-transparent text-white/80 hover:bg-white/10 hover:text-white"
						icon={<Icon name="x" className="h-4 w-4" />}
					/>
				</div>

				<div className="max-h-[70vh] space-y-3 overflow-y-auto p-5">
					{batchDetailQuery.isLoading ? (
						<div className="bg-muted h-24 animate-pulse rounded-lg" />
					) : !batchDetail ? (
						<p className="text-muted-foreground text-xs">
							No se encontró información del lote.
						</p>
					) : (
						<>
							<div className="grid grid-cols-3 gap-2 text-center">
								<div className="bg-muted/30 rounded-lg border p-2">
									<div className="text-lg font-bold">
										{batchDetail.totalCount ?? batchDetail.todos?.length ?? 0}
									</div>
									<div className="text-muted-foreground text-[11px]">Total</div>
								</div>
								<div className="bg-muted/30 rounded-lg border p-2">
									<div className="text-verde text-lg font-bold">
										{batchDetail.completedCount ?? 0}
									</div>
									<div className="text-muted-foreground text-[11px]">
										Completadas
									</div>
								</div>
								<div className="bg-muted/30 rounded-lg border p-2">
									<div className="text-lg font-bold">
										{batchDetail.progressPercent ?? 0}%
									</div>
									<div className="text-muted-foreground text-[11px]">Avance</div>
								</div>
							</div>

							{batchDetail.todos && batchDetail.todos.length > 0 && (
								<ul className="divide-border/60 divide-y rounded-lg border p-2">
									{batchDetail.todos.map(item => (
										<li
											key={item.id}
											className="flex items-center justify-between gap-2 py-1.5 text-xs"
										>
											<span className="font-medium">{item.title}</span>
											<Badge
												variant={
													TODO_STATUS_BADGE_VARIANT[item.status] ??
													'neutral'
												}
												size="sm"
											>
												{TODO_STATUS_LABELS[item.status] ?? item.status}
											</Badge>
										</li>
									))}
								</ul>
							)}
						</>
					)}
				</div>
			</Dialog>
		</div>
	)
}
