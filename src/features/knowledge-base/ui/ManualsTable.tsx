import {
	hasManualPdf,
	MANUAL_FORMAT_LABELS,
	MANUAL_STATUS_BADGE_VARIANT,
	MANUAL_STATUS_LABELS,
	MANUAL_TYPE_LABELS,
	type ManualDto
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

interface ManualsTableProps {
	rows: ManualDto[]
	isLoading: boolean
	isError: boolean
	isRefreshing: boolean
	isStaleData: boolean
	canDownload: boolean
	canPublish: boolean
	canUpdate: boolean
	canDelete: boolean
	downloadingId: string | null
	onView: (item: ManualDto) => void
	onDownloadPdf: (item: ManualDto) => void
	onPublish: (item: ManualDto) => void
	onEdit: (item: ManualDto) => void
	onDelete: (item: ManualDto) => void
}

export function ManualsTable({
	rows,
	isLoading,
	isError,
	isRefreshing,
	isStaleData,
	canDownload,
	canPublish,
	canUpdate,
	canDelete,
	downloadingId,
	onView,
	onDownloadPdf,
	onPublish,
	onEdit,
	onDelete
}: ManualsTableProps) {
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
							<TableHead size="xxLarge">Título / Versión</TableHead>
							<TableHead size="medium">Tipo</TableHead>
							<TableHead size="medium">Formato</TableHead>
							<TableHead size="small">Estado</TableHead>
							<TableHead size="small">Actualización</TableHead>
							<TableHead size="large" stickyRight className="text-right">
								Acciones
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, index) => (
								<TableRow key={`man-skeleton-${index}`}>
									<TableCell size="auto" colSpan={6}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : isError ? (
							<TableCellError />
						) : rows.length === 0 ? (
							<TableCellEmpty />
						) : (
							rows.map(item => {
								const hasPdf = hasManualPdf(item)
								return (
									<TableRow key={item.id}>
										<TableCell size="xxLarge" className="py-1.5 whitespace-normal">
											<div className="flex flex-wrap items-center gap-1.5">
												<span className="font-semibold">{item.title}</span>
												<Badge variant="outline" size="sm">
													v{item.documentVersion || '1.0'}
												</Badge>
											</div>
											<div className="text-muted-foreground text-xs">
												{item.summary || item.slug}
											</div>
										</TableCell>
										<TableCell size="medium">
											{MANUAL_TYPE_LABELS[item.manualType] ?? item.manualType}
										</TableCell>
										<TableCell size="medium">
											<div className="flex flex-wrap items-center gap-1.5">
												<span>
													{MANUAL_FORMAT_LABELS[item.format] ??
														item.format}
												</span>
												{hasPdf && (
													<Badge variant="info-soft" size="sm">
														PDF
													</Badge>
												)}
											</div>
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={
													MANUAL_STATUS_BADGE_VARIANT[item.status] ??
													'neutral'
												}
												size="sm"
											>
												{MANUAL_STATUS_LABELS[item.status] ?? item.status}
											</Badge>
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
											<div className="flex flex-wrap items-center justify-end gap-1">
												<IconButton
													label={`Ver ${item.title}`}
													size="sm"
													color="ghost"
													onClick={() => onView(item)}
													className="text-foreground hover:bg-muted border-transparent"
													icon={<Icon name="eye" className="h-4 w-4" />}
												/>
												{canDownload && hasPdf && (
													<IconButton
														label={`Descargar PDF de ${item.title}`}
														size="sm"
														color="ghost"
														disabled={downloadingId === item.id}
														onClick={() => onDownloadPdf(item)}
														className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
														icon={
															<Icon
																name="download"
																className="h-4 w-4"
															/>
														}
													/>
												)}
												{canPublish && (
													<IconButton
														label={`Publicar o cambiar estado de ${item.title}`}
														size="sm"
														color="ghost"
														onClick={() => onPublish(item)}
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
														label={`Editar ${item.title}`}
														size="sm"
														color="ghost"
														onClick={() => onEdit(item)}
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
														label={`Eliminar ${item.title}`}
														size="sm"
														color="ghost"
														onClick={() => onDelete(item)}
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
	)
}
