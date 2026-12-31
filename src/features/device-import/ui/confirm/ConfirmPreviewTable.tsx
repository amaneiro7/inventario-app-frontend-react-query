import { memo } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import {
	IMPORT_ACTION_LABELS,
	type ImportPreviewItemDto,
	type ImportRowAction
} from '@/entities/deviceImport/domain/deviceImport.types'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import Typography from '@/shared/ui/Typography'
import { isRowApplicable } from '../../model/confirmApplyHelpers'
import { ImportDiffLine } from '../shared/ImportDiffLine'

const ACTION_BADGE_VARIANT: Record<
	ImportRowAction,
	'success-soft' | 'info-soft' | 'neutral' | 'warning-soft'
> = {
	CREATE: 'success-soft',
	UPDATE: 'info-soft',
	UNCHANGED: 'neutral',
	NEEDS_REVIEW: 'warning-soft'
}

interface ConfirmPreviewTableProps {
	items: ImportPreviewItemDto[]
	selectedRowNumbers: Set<number>
	expandedRows: Record<number, boolean>
	isApplying: boolean
	onToggleRow: (rowNumber: number) => void
	onToggleExpand: (rowNumber: number) => void
}

export const ConfirmPreviewTable = memo(
	({
		items,
		selectedRowNumbers,
		expandedRows,
		isApplying,
		onToggleRow,
		onToggleExpand
	}: ConfirmPreviewTableProps) => (
		<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
			<Table className="w-full min-w-215">
				<TableHeader>
					<TableRow>
						<TableHead size="xxSmall">
							<span className="sr-only">Seleccionar</span>
						</TableHead>
						<TableHead size="medium">Fila / Acción</TableHead>
						<TableHead size="xLarge">Equipo / Serial / IP</TableHead>
						<TableHead size="xLarge">Ubicación / Usuario</TableHead>
						<TableHead size="auto">Diferencias / Alertas</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{items.length === 0 ? (
						<TableCellEmpty />
					) : (
						items.map(item => {
							const applicable = isRowApplicable(item)
							const checked = selectedRowNumbers.has(item.rowNumber)
							const isExpanded = Boolean(expandedRows[item.rowNumber])
							const visibleDiffs = isExpanded ? item.diffs : item.diffs.slice(0, 3)
							const hiddenDiffCount = item.diffs.length - visibleDiffs.length
							const checkboxTooltip =
								item.action === 'NEEDS_REVIEW'
									? 'Esta fila requiere revisión y se omitirá automáticamente. Resuelve sus dependencias en el Paso 2 o corrige los datos en el Excel.'
									: item.action === 'UNCHANGED'
										? 'Esta fila no presenta cambios respecto al inventario actual y se omitirá automáticamente.'
										: undefined

							return (
								<TableRow
									key={item.rowNumber}
									className={cn(!applicable && 'opacity-75')}
								>
									<TableCell
										size="xxSmall"
										className="h-auto py-3 align-top whitespace-normal"
									>
										<span
											className={cn(
												'inline-flex',
												!applicable && 'cursor-help'
											)}
											title={checkboxTooltip}
										>
											<input
												type="checkbox"
												aria-label={`Seleccionar fila ${item.rowNumber}`}
												checked={checked}
												disabled={!applicable || isApplying}
												onChange={() => onToggleRow(item.rowNumber)}
												className="accent-azul mt-0.5 h-4 w-4 rounded"
											/>
										</span>
									</TableCell>
									<TableCell
										size="medium"
										className="h-auto space-y-1 py-3 align-top whitespace-normal"
									>
										<div className="flex flex-wrap items-center gap-1.5">
											<Typography
												variant="span"
												option="tiny"
												weight="semibold"
												className="font-mono"
											>
												#{item.rowNumber}
											</Typography>
											<Badge
												variant={ACTION_BADGE_VARIANT[item.action]}
												size="sm"
											>
												{IMPORT_ACTION_LABELS[item.action]}
											</Badge>
										</div>
										{item.matchedBy && (
											<Typography
												variant="p"
												option="tiny"
												color="gray-600"
												className="dark:text-slate-400"
											>
												Match: {item.matchedBy}
											</Typography>
										)}
									</TableCell>
									<TableCell
										size="xLarge"
										className="h-auto space-y-0.5 py-3 align-top whitespace-normal"
									>
										<Typography
											variant="p"
											option="tiny"
											weight="semibold"
											color="foreground"
										>
											{item.computerName ?? '—'}
										</Typography>
										<Typography
											variant="p"
											option="tiny"
											color="gray-600"
											className="font-mono dark:text-slate-400"
										>
											{item.serial ?? 'Sin serial'}
										</Typography>
										{item.ipAddress && (
											<Typography
												variant="p"
												option="tiny"
												color="gray-600"
												className="font-mono dark:text-slate-400"
											>
												{item.ipAddress}
											</Typography>
										)}
									</TableCell>
									<TableCell
										size="xLarge"
										className="h-auto space-y-0.5 py-3 align-top whitespace-normal"
									>
										<Typography
											variant="p"
											option="tiny"
											color="foreground"
											className="wrap-break-words"
										>
											{item.ubicacion ?? '—'}
										</Typography>
										<Typography
											variant="p"
											option="tiny"
											color="gray-600"
											className="wrap-break-words dark:text-slate-400"
										>
											{item.usuario ?? 'Sin usuario'}
										</Typography>
									</TableCell>
									<TableCell
										size="auto"
										className="h-auto space-y-1.5 py-3 pr-3 align-top whitespace-normal"
									>
										{visibleDiffs.length > 0 && (
											<div className="space-y-1">
												{visibleDiffs.map((diff, idx) => (
													<ImportDiffLine
														key={`${diff.field}-${idx}`}
														diff={diff}
													/>
												))}
											</div>
										)}

										{item.diffs.length > 3 && (
											<button
												type="button"
												onClick={() => onToggleExpand(item.rowNumber)}
												className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
											>
												{isExpanded ? (
													<>
														<ChevronUp
															className="h-3.5 w-3.5"
															aria-hidden="true"
														/>
														Mostrar menos
													</>
												) : (
													<>
														<ChevronDown
															className="h-3.5 w-3.5"
															aria-hidden="true"
														/>
														Ver {hiddenDiffCount} cambio(s) más
													</>
												)}
											</button>
										)}

										{item.warnings.map((warning, idx) => (
											<Typography
												key={`warn-${idx}`}
												variant="p"
												option="tiny"
												className="text-amber-700 dark:text-amber-300"
											>
												⚠ {warning}
											</Typography>
										))}

										{item.reasons.map((reason, idx) => (
											<Typography
												key={`reason-${idx}`}
												variant="p"
												option="tiny"
												color="rojo"
											>
												• {reason}
											</Typography>
										))}

										{item.diffs.length === 0 &&
											item.warnings.length === 0 &&
											item.reasons.length === 0 && (
												<Typography
													variant="span"
													option="tiny"
													color="gray-600"
													className="dark:text-slate-400"
												>
													Sin diferencias detectadas
												</Typography>
											)}
									</TableCell>
								</TableRow>
							)
						})
					)}
				</TableBody>
			</Table>
		</TableScrollContainer>
	)
)

ConfirmPreviewTable.displayName = 'ConfirmPreviewTable'
