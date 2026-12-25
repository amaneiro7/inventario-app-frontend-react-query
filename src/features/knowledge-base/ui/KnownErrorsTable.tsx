import {
	KNOWN_ERROR_SEVERITY_BADGE_VARIANT,
	KNOWN_ERROR_SEVERITY_LABELS,
	KNOWN_ERROR_STATUS_BADGE_VARIANT,
	KNOWN_ERROR_STATUS_LABELS,
	type KnownErrorDto
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { Badge } from '@/shared/ui/Badge'
import { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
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

interface KnownErrorsTableProps {
	rows: KnownErrorDto[]
	isLoading: boolean
	isError: boolean
	isRefreshing: boolean
	isStaleData: boolean
	canUpdate: boolean
	canVerify: boolean
	canDelete: boolean
	isIncrementingOccurrence: boolean
	onIncrementOccurrence: (id: string) => void
	onView: (item: KnownErrorDto) => void
	onVerify: (item: KnownErrorDto) => void
	onEdit: (item: KnownErrorDto) => void
	onDelete: (item: KnownErrorDto) => void
}

export function KnownErrorsTable({
	rows,
	isLoading,
	isError,
	isRefreshing,
	isStaleData,
	canUpdate,
	canVerify,
	canDelete,
	isIncrementingOccurrence,
	onIncrementOccurrence,
	onView,
	onVerify,
	onEdit,
	onDelete
}: KnownErrorsTableProps) {
	return (
		<TablePageWrapper>
			<TableScrollContainer
				isFetching={isRefreshing}
				isStaleData={isStaleData}
				className="border-border/70 bg-card rounded-xl border shadow-xs"
			>
				<Table className="w-full" isFetching={isStaleData}>
					<TableHeader>
						<TableRow>
							<TableHead size="medium">Código</TableHead>
							<TableHead size="xxLarge">Título / Síntomas</TableHead>
							<TableHead size="small">Severidad</TableHead>
							<TableHead size="small">Estado</TableHead>
							<TableHead size="small">Ocurrencias</TableHead>
							<TableHead size="small">Actualización</TableHead>
							<TableHead size="large" stickyRight className="text-right">
								Acciones
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, index) => (
								<TableRow key={`ke-skeleton-${index}`}>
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
							rows.map(item => (
								<TableRow key={item.id}>
									<TableCell size="medium" className="py-1.5 whitespace-normal">
										<div className="font-mono text-xs font-semibold">
											{item.code}
										</div>
										{item.technicalCode && (
											<div className="text-muted-foreground font-mono text-[11px]">
												{item.technicalCode}
											</div>
										)}
									</TableCell>
									<TableCell size="xxLarge" className="py-1.5 whitespace-normal">
										<div className="font-semibold">{item.title}</div>
										<div className="text-muted-foreground line-clamp-1 text-xs">
											{item.symptoms}
										</div>
									</TableCell>
									<TableCell size="small">
										<Badge
											variant={
												KNOWN_ERROR_SEVERITY_BADGE_VARIANT[item.severity] ??
												'neutral'
											}
											size="sm"
										>
											{KNOWN_ERROR_SEVERITY_LABELS[item.severity] ??
												item.severity}
										</Badge>
									</TableCell>
									<TableCell size="small">
										<Badge
											variant={
												KNOWN_ERROR_STATUS_BADGE_VARIANT[item.status] ??
												'neutral'
											}
											size="sm"
										>
											{KNOWN_ERROR_STATUS_LABELS[item.status] ?? item.status}
										</Badge>
									</TableCell>
									<TableCell size="small">
										<div className="flex items-center gap-1.5">
											<Badge variant="outline" size="sm">
												{item.occurrenceCount}
											</Badge>
											{canUpdate && (
												<button
													type="button"
													aria-label={`Sumar ocurrencia a ${item.code}`}
													disabled={isIncrementingOccurrence}
													onClick={() => onIncrementOccurrence(item.id)}
													className="border-border hover:bg-muted rounded border px-1.5 py-0.5 text-[11px] font-semibold transition"
												>
													+1
												</button>
											)}
										</div>
									</TableCell>
									<TableCell size="small" className="text-xs">
										{formatIsoDate(item.updatedAt ?? item.createdAt)}
									</TableCell>
									<TableCell
										size="large"
										align="right"
										stickyRight
										className="pe-2"
									>
										<div className="flex items-center justify-end gap-1">
											<IconButton
												label={`Ver detalle de ${item.code}`}
												size="sm"
												color="ghost"
												onClick={() => onView(item)}
												className="text-foreground hover:bg-muted border-transparent"
												icon={<Icon name="eye" className="h-4 w-4" />}
											/>
											{canVerify && (
												<IconButton
													label={`Verificar ${item.code}`}
													size="sm"
													color="ghost"
													onClick={() => onVerify(item)}
													className="border-transparent text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
													icon={
														<Icon
															name="checkCircle2"
															className="h-4 w-4"
														/>
													}
												/>
											)}
											{canUpdate && (
												<IconButton
													label={`Editar ${item.code}`}
													size="sm"
													color="ghost"
													onClick={() => onEdit(item)}
													className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
													icon={<Icon name="edit" className="h-4 w-4" />}
												/>
											)}
											{canDelete && (
												<IconButton
													label={`Eliminar ${item.code}`}
													size="sm"
													color="ghost"
													onClick={() => onDelete(item)}
													className="text-rojo hover:bg-rojo/10 border-transparent"
													icon={<Icon name="trash" className="h-4 w-4" />}
												/>
											)}
										</div>
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</TableScrollContainer>
		</TablePageWrapper>
	)
}
