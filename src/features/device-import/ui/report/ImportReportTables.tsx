import { memo } from 'react'
import { CheckCircle2, ChevronDown, ChevronUp, XCircle } from 'lucide-react'
import {
	buildDependencyKey,
	IMPORT_ACTION_LABELS,
	IMPORT_ALIAS_ENTITY_LABELS,
	type ImportApplyAppliedRowDto,
	type ImportApplyFailedRowDto,
	type ImportApplyPendingReviewRowDto,
	type ImportRowAction,
	type ImportUnresolvedDependencyDto
} from '@/entities/deviceImport/domain/deviceImport.types'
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
import { ImportDiffLine } from '../shared/ImportDiffLine'

export const AppliedRowsTable = memo(
	({
		rows,
		expandedRows,
		onToggleExpand
	}: {
		rows: ImportApplyAppliedRowDto[]
		expandedRows: Record<number, boolean>
		onToggleExpand: (rowNumber: number) => void
	}) => (
		<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
			<Table className="w-full min-w-[760px]">
				<TableHeader>
					<TableRow>
						<TableHead size="medium">Fila / Acción</TableHead>
						<TableHead size="xLarge">Equipo / Serial / IP</TableHead>
						<TableHead size="xLarge">Ubicación</TableHead>
						<TableHead size="auto">Diferencias / Alertas</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.length === 0 ? (
						<TableCellEmpty />
					) : (
						rows.map(row => {
							const diffs = row.diffs ?? []
							const warnings = row.warnings ?? []
							const isExpanded = Boolean(expandedRows[row.rowNumber])
							const visibleDiffs = isExpanded ? diffs : diffs.slice(0, 3)
							const hiddenDiffCount = diffs.length - visibleDiffs.length
							const isCreate = row.action === 'CREATE'

							return (
								<TableRow key={`applied-${row.rowNumber}`}>
									<TableCell
										size="medium"
										className="h-auto space-y-1 py-3 align-top whitespace-normal"
									>
										<Typography
											variant="span"
											option="tiny"
											weight="semibold"
											className="block font-mono"
										>
											#{row.rowNumber}
										</Typography>
										<Badge
											variant={isCreate ? 'success-soft' : 'info-soft'}
											size="sm"
										>
											{IMPORT_ACTION_LABELS[row.action as ImportRowAction] ??
												row.action}
										</Badge>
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
											{row.computerName ?? '—'}
										</Typography>
										<Typography
											variant="p"
											option="tiny"
											color="gray-600"
											className="font-mono dark:text-slate-400"
										>
											{row.serial ?? 'Sin serial'}
										</Typography>
										{row.ipAddress && (
											<Typography
												variant="p"
												option="tiny"
												color="gray-600"
												className="font-mono dark:text-slate-400"
											>
												{row.ipAddress}
											</Typography>
										)}
									</TableCell>
									<TableCell
										size="xLarge"
										className="h-auto py-3 align-top break-words whitespace-normal"
									>
										{row.ubicacion ?? '—'}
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
										{diffs.length > 3 && (
											<button
												type="button"
												onClick={() => onToggleExpand(row.rowNumber)}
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
										{warnings.map((warning, idx) => (
											<Typography
												key={`awarn-${idx}`}
												variant="p"
												option="tiny"
												className="text-amber-700 dark:text-amber-300"
											>
												⚠ {warning}
											</Typography>
										))}
										{diffs.length === 0 && warnings.length === 0 && (
											<Typography
												variant="span"
												option="tiny"
												color="gray-600"
												className="dark:text-slate-400"
											>
												{isCreate
													? 'Equipo creado con los datos del archivo'
													: 'Actualización aplicada'}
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
AppliedRowsTable.displayName = 'AppliedRowsTable'

export const PendingReviewTable = memo(({ rows }: { rows: ImportApplyPendingReviewRowDto[] }) => (
	<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
		<Table className="w-full min-w-[720px]">
			<TableHeader>
				<TableRow>
					<TableHead size="xSmall">Fila</TableHead>
					<TableHead size="xLarge">Equipo / Serial / IP</TableHead>
					<TableHead size="xLarge">Ubicación</TableHead>
					<TableHead size="auto">Motivos / Alertas</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{rows.length === 0 ? (
					<TableCellEmpty />
				) : (
					rows.map(row => (
						<TableRow key={`pending-${row.rowNumber}`}>
							<TableCell
								size="xSmall"
								className="h-auto py-3 align-top font-mono font-semibold whitespace-normal"
							>
								#{row.rowNumber}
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
									{row.computerName ?? '—'}
								</Typography>
								<Typography
									variant="p"
									option="tiny"
									color="gray-600"
									className="font-mono dark:text-slate-400"
								>
									{row.serial ?? 'Sin serial'}
								</Typography>
								{row.ipAddress && (
									<Typography
										variant="p"
										option="tiny"
										color="gray-600"
										className="font-mono dark:text-slate-400"
									>
										{row.ipAddress}
									</Typography>
								)}
							</TableCell>
							<TableCell
								size="xLarge"
								className="h-auto py-3 align-top break-words whitespace-normal"
							>
								{row.ubicacion ?? '—'}
							</TableCell>
							<TableCell
								size="auto"
								className="h-auto space-y-1 py-3 pr-3 align-top whitespace-normal"
							>
								{row.reasons.map((reason, idx) => (
									<Typography
										key={`preason-${idx}`}
										variant="p"
										option="tiny"
										color="rojo"
									>
										• {reason}
									</Typography>
								))}
								{(row.warnings ?? []).map((warning, idx) => (
									<Typography
										key={`pwarn-${idx}`}
										variant="p"
										option="tiny"
										className="text-amber-700 dark:text-amber-300"
									>
										⚠ {warning}
									</Typography>
								))}
							</TableCell>
						</TableRow>
					))
				)}
			</TableBody>
		</Table>
	</TableScrollContainer>
))
PendingReviewTable.displayName = 'PendingReviewTable'

export const UnresolvedDependenciesTable = memo(
	({ dependencies }: { dependencies: ImportUnresolvedDependencyDto[] }) => (
		<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
			<Table className="w-full min-w-[680px]">
				<TableHeader>
					<TableRow>
						<TableHead size="medium">Entidad</TableHead>
						<TableHead size="xLarge">Valor en Excel</TableHead>
						<TableHead size="large">Filas afectadas</TableHead>
						<TableHead size="auto">Motivo</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{dependencies.length === 0 ? (
						<TableCellEmpty />
					) : (
						dependencies.map(dep => (
							<TableRow
								key={buildDependencyKey(
									dep.entityType,
									dep.normalizedSource,
									dep.sourceValue
								)}
							>
								<TableCell
									size="medium"
									className="h-auto py-3 align-top whitespace-normal"
								>
									<Badge variant="info-soft" size="sm">
										{IMPORT_ALIAS_ENTITY_LABELS[dep.entityType] ??
											dep.entityType}
									</Badge>
								</TableCell>
								<TableCell
									size="xLarge"
									className="h-auto py-3 align-top font-semibold break-words whitespace-normal"
								>
									{dep.sourceValue}
								</TableCell>
								<TableCell
									size="large"
									className="h-auto py-3 align-top whitespace-normal"
								>
									<Typography variant="p" option="tiny" weight="semibold">
										{dep.affectedRowsCount} fila(s)
									</Typography>
									{dep.sampleRowNumbers.length > 0 && (
										<Typography
											variant="p"
											option="tiny"
											color="gray-600"
											className="dark:text-slate-400"
										>
											Ej. #{dep.sampleRowNumbers.slice(0, 5).join(', #')}
										</Typography>
									)}
								</TableCell>
								<TableCell
									size="auto"
									className="text-muted-foreground h-auto py-3 pr-3 align-top whitespace-normal"
								>
									{dep.reason}
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>
		</TableScrollContainer>
	)
)
UnresolvedDependenciesTable.displayName = 'UnresolvedDependenciesTable'

export const FailedRowsTable = memo(({ rows }: { rows: ImportApplyFailedRowDto[] }) => (
	<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
		<Table className="w-full min-w-[680px]">
			<TableHeader>
				<TableRow>
					<TableHead size="xSmall">Fila</TableHead>
					<TableHead size="small">Acción</TableHead>
					<TableHead size="medium">Serial</TableHead>
					<TableHead size="medium">Equipo</TableHead>
					<TableHead size="auto">Error</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{rows.length === 0 ? (
					<TableRow className="relative h-24">
						<TableCell
							data-table-overlay="true"
							size="auto"
							className="absolute inset-0 flex w-full items-center justify-center"
						>
							<span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
								<CheckCircle2 className="h-4 w-4" aria-hidden="true" />
								No hubo errores al aplicar las filas.
							</span>
						</TableCell>
					</TableRow>
				) : (
					rows.map((row, index) => (
						<TableRow key={`failed-${row.rowNumber}-${index}`}>
							<TableCell size="xSmall" className="font-mono">
								#{row.rowNumber}
							</TableCell>
							<TableCell size="small">
								<Badge variant="danger-soft" size="sm">
									{row.action}
								</Badge>
							</TableCell>
							<TableCell size="medium" className="font-mono">
								{row.serial ?? '—'}
							</TableCell>
							<TableCell size="medium" className="font-medium">
								{row.computerName ?? '—'}
							</TableCell>
							<TableCell
								size="auto"
								className="h-auto py-2.5 pr-3 align-top whitespace-normal"
							>
								<Typography
									variant="span"
									option="tiny"
									color="rojo"
									className="inline-flex items-start gap-1.5"
								>
									<XCircle
										className="mt-0.5 h-3.5 w-3.5 shrink-0"
										aria-hidden="true"
									/>
									{row.error}
								</Typography>
							</TableCell>
						</TableRow>
					))
				)}
			</TableBody>
		</Table>
	</TableScrollContainer>
))
FailedRowsTable.displayName = 'FailedRowsTable'
