import { memo, useMemo, useState } from 'react'
import {
	AlertTriangle,
	CheckCircle2,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	Copy,
	RotateCcw,
	Search,
	XCircle
} from 'lucide-react'
import {
	buildDependencyKey,
	formatImportDiffField,
	formatImportDiffValue,
	IMPORT_ACTION_LABELS,
	IMPORT_ALIAS_ENTITY_LABELS,
	type DeviceImportApplyDto,
	type ImportItemDiffDto,
	type ImportRowAction
} from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { cn } from '@/shared/lib/utils'

const PAGE_SIZE = 50

type ReportTab = 'applied' | 'pendingReview' | 'unresolvedDependencies' | 'failed'

interface ImportApplyReportProps {
	applyResult: DeviceImportApplyDto
	onReset: () => void
	onOpenErrorsSheet: () => void
}

function ReportDiffLine({ diff }: { diff: ImportItemDiffDto }) {
	const oldText = formatImportDiffValue(diff.field, diff.oldValue, diff.oldLabel)
	const newText = formatImportDiffValue(diff.field, diff.newValue, diff.newLabel)
	return (
		<div className="bg-muted/40 flex flex-wrap items-baseline gap-1.5 rounded px-2 py-1 text-xs">
			<span className="text-foreground font-semibold">
				{formatImportDiffField(diff.field)}:
			</span>
			<span className="text-muted-foreground line-through">{oldText}</span>
			<span className="text-muted-foreground">→</span>
			<span className="font-semibold text-emerald-700 dark:text-emerald-300">{newText}</span>
		</div>
	)
}

function resolveDefaultTab(result: DeviceImportApplyDto): ReportTab {
	if (result.failed.length > 0) return 'failed'
	if ((result.applied?.length ?? 0) > 0) return 'applied'
	if ((result.pendingReview?.length ?? 0) > 0) return 'pendingReview'
	if ((result.unresolvedDependencies?.length ?? 0) > 0) return 'unresolvedDependencies'
	return 'applied'
}

export const ImportApplyReport = memo(
	({ applyResult, onReset, onOpenErrorsSheet }: ImportApplyReportProps) => {
		const { summary } = applyResult
		const appliedRows = useMemo(() => applyResult.applied ?? [], [applyResult.applied])
		const pendingRows = useMemo(
			() => applyResult.pendingReview ?? [],
			[applyResult.pendingReview]
		)
		const unresolvedDeps = useMemo(
			() => applyResult.unresolvedDependencies ?? [],
			[applyResult.unresolvedDependencies]
		)
		const failedRows = useMemo(() => applyResult.failed ?? [], [applyResult.failed])

		const [activeTab, setActiveTab] = useState<ReportTab>(() => resolveDefaultTab(applyResult))
		const [searchTerm, setSearchTerm] = useState('')
		const [page, setPage] = useState(1)
		const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({})
		const [copiedTab, setCopiedTab] = useState<ReportTab | null>(null)

		const hasFailures = summary.failed > 0

		const normalizedQuery = searchTerm.trim().toLowerCase()

		const filteredApplied = useMemo(() => {
			if (!normalizedQuery) return appliedRows
			return appliedRows.filter(row =>
				[row.rowNumber, row.action, row.serial, row.computerName, row.ipAddress, row.ubicacion]
					.filter(Boolean)
					.some(v => String(v).toLowerCase().includes(normalizedQuery))
			)
		}, [appliedRows, normalizedQuery])

		const filteredPending = useMemo(() => {
			if (!normalizedQuery) return pendingRows
			return pendingRows.filter(row =>
				[
					row.rowNumber,
					row.serial,
					row.computerName,
					row.ipAddress,
					row.ubicacion,
					...row.reasons
				]
					.filter(Boolean)
					.some(v => String(v).toLowerCase().includes(normalizedQuery))
			)
		}, [pendingRows, normalizedQuery])

		const activeListLength =
			activeTab === 'applied'
				? filteredApplied.length
				: activeTab === 'pendingReview'
					? filteredPending.length
					: 0
		const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE))
		const safePage = Math.min(page, totalPages)

		const paginatedApplied = useMemo(() => {
			const start = (safePage - 1) * PAGE_SIZE
			return filteredApplied.slice(start, start + PAGE_SIZE)
		}, [filteredApplied, safePage])

		const paginatedPending = useMemo(() => {
			const start = (safePage - 1) * PAGE_SIZE
			return filteredPending.slice(start, start + PAGE_SIZE)
		}, [filteredPending, safePage])

		const handleTabChange = (tab: ReportTab) => {
			setActiveTab(tab)
			setSearchTerm('')
			setPage(1)
		}

		const toggleExpand = (rowNumber: number) => {
			setExpandedRows(prev => ({ ...prev, [rowNumber]: !prev[rowNumber] }))
		}

		const copyTsv = async (tab: ReportTab) => {
			let header = ''
			let lines: string[] = []

			if (tab === 'applied') {
				header = ['Fila', 'Acción', 'Equipo', 'Serial', 'IP', 'Ubicación', 'Cambios'].join(
					'\t'
				)
				lines = appliedRows.map(row =>
					[
						row.rowNumber,
						row.action,
						row.computerName ?? '',
						row.serial ?? '',
						row.ipAddress ?? '',
						row.ubicacion ?? '',
						(row.diffs ?? [])
							.map(
								d =>
									`${formatImportDiffField(d.field)}: ${formatImportDiffValue(d.field, d.oldValue, d.oldLabel)} -> ${formatImportDiffValue(d.field, d.newValue, d.newLabel)}`
							)
							.join(' | ')
					].join('\t')
				)
			} else if (tab === 'pendingReview') {
				header = ['Fila', 'Equipo', 'Serial', 'IP', 'Ubicación', 'Motivos', 'Alertas'].join(
					'\t'
				)
				lines = pendingRows.map(row =>
					[
						row.rowNumber,
						row.computerName ?? '',
						row.serial ?? '',
						row.ipAddress ?? '',
						row.ubicacion ?? '',
						row.reasons.join(' | '),
						(row.warnings ?? []).join(' | ')
					].join('\t')
				)
			} else if (tab === 'unresolvedDependencies') {
				header = ['Entidad', 'Valor en Excel', 'Filas afectadas', 'Muestra', 'Motivo'].join(
					'\t'
				)
				lines = unresolvedDeps.map(dep =>
					[
						IMPORT_ALIAS_ENTITY_LABELS[dep.entityType] ?? dep.entityType,
						dep.sourceValue,
						dep.affectedRowsCount,
						dep.sampleRowNumbers.join(', '),
						dep.reason
					].join('\t')
				)
			} else {
				header = ['Fila', 'Acción', 'Serial', 'Equipo', 'Error'].join('\t')
				lines = failedRows.map(row =>
					[
						row.rowNumber,
						row.action,
						row.serial ?? '',
						row.computerName ?? '',
						row.error
					].join('\t')
				)
			}

			if (lines.length === 0) return

			try {
				await navigator.clipboard.writeText([header, ...lines].join('\n'))
				setCopiedTab(tab)
				setTimeout(() => setCopiedTab(null), 2000)
			} catch {
				// Ignorar si el navegador bloquea el portapapeles
			}
		}

		const tabs: Array<{ key: ReportTab; label: string; count: number; badgeClass: string }> = [
			{
				key: 'applied',
				label: 'Aplicados',
				count: appliedRows.length,
				badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
			},
			{
				key: 'pendingReview',
				label: 'Pendientes de revisión',
				count: pendingRows.length,
				badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
			},
			{
				key: 'unresolvedDependencies',
				label: 'Dependencias sin resolver',
				count: unresolvedDeps.length,
				badgeClass: 'bg-orange-500/15 text-orange-800 dark:text-orange-300'
			},
			{
				key: 'failed',
				label: 'Con error',
				count: failedRows.length,
				badgeClass: 'bg-red-500/15 text-red-700 dark:text-red-300'
			}
		]

		const hasAnyDetail =
			appliedRows.length > 0 ||
			pendingRows.length > 0 ||
			unresolvedDeps.length > 0 ||
			failedRows.length > 0

		const currentTabCount =
			activeTab === 'applied'
				? appliedRows.length
				: activeTab === 'pendingReview'
					? pendingRows.length
					: activeTab === 'unresolvedDependencies'
						? unresolvedDeps.length
						: failedRows.length

		return (
			<Card>
				<CardContent className="space-y-6 p-6">
					<div
						className={cn(
							'flex flex-wrap items-start justify-between gap-4 rounded-xl border p-5',
							hasFailures
								? 'border-amber-500/40 bg-amber-500/10'
								: 'border-emerald-500/40 bg-emerald-500/10'
						)}
					>
						<div className="flex items-start gap-3">
							{hasFailures ? (
								<AlertTriangle
									className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-300"
									aria-hidden="true"
								/>
							) : (
								<CheckCircle2
									className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-300"
									aria-hidden="true"
								/>
							)}
							<div className="space-y-1">
								<h2 className="text-lg font-semibold">
									{hasFailures
										? 'Importación completada con errores parciales'
										: 'Importación completada correctamente'}
								</h2>
								<p className="text-muted-foreground text-sm">
									Hoja procesada: <strong>{applyResult.sheetName}</strong>. Alias
									persistidos en el diccionario:{' '}
									<strong>{applyResult.persistedAliasesCount}</strong>.
								</p>
							</div>
						</div>
						{applyResult.errorsSheet && applyResult.errorsSheet.totalRows > 0 && (
							<button
								type="button"
								onClick={onOpenErrorsSheet}
								className="border-amber-500/40 bg-background text-amber-800 hover:bg-amber-500/10 dark:text-amber-200 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold"
							>
								<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
								Ver Hoja Errores ({applyResult.errorsSheet.totalRows})
							</button>
						)}
					</div>

					<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
						<div className="border-border bg-muted/30 rounded-lg border p-3">
							<p className="text-muted-foreground text-xs">Evaluadas</p>
							<p className="mt-1 text-2xl font-bold">{summary.totalEvaluated}</p>
						</div>
						<div className="border-emerald-500/30 bg-emerald-500/10 rounded-lg border p-3">
							<p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
								Creadas
							</p>
							<p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
								{summary.created}
							</p>
						</div>
						<div className="border-sky-500/30 bg-sky-500/10 rounded-lg border p-3">
							<p className="text-xs font-medium text-sky-700 dark:text-sky-300">
								Actualizadas
							</p>
							<p className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-300">
								{summary.updated}
							</p>
						</div>
						<div className="border-border bg-muted/30 rounded-lg border p-3">
							<p className="text-muted-foreground text-xs">Sin cambios</p>
							<p className="mt-1 text-2xl font-bold">{summary.skippedUnchanged}</p>
						</div>
						<div className="border-amber-500/30 bg-amber-500/10 rounded-lg border p-3">
							<p className="text-xs font-medium text-amber-800 dark:text-amber-300">
								Omit. revisión
							</p>
							<p className="mt-1 text-2xl font-bold text-amber-800 dark:text-amber-300">
								{summary.skippedNeedsReview}
							</p>
						</div>
						<div
							className={cn(
								'rounded-lg border p-3',
								hasFailures
									? 'border-red-500/30 bg-red-500/10'
									: 'border-border bg-muted/30'
							)}
						>
							<p
								className={cn(
									'text-xs font-medium',
									hasFailures
										? 'text-red-700 dark:text-red-300'
										: 'text-muted-foreground'
								)}
							>
								Fallidas
							</p>
							<p
								className={cn(
									'mt-1 text-2xl font-bold',
									hasFailures && 'text-red-700 dark:text-red-300'
								)}
							>
								{summary.failed}
							</p>
						</div>
					</div>

					{hasAnyDetail && (
						<div className="space-y-4">
							<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
								<fieldset className="flex flex-wrap gap-1.5">
									<legend className="sr-only">
										Detalle del reporte de importación
									</legend>
									{tabs.map(tab => {
										const isActive = activeTab === tab.key
										return (
											<button
												key={tab.key}
												type="button"
												aria-pressed={isActive}
												onClick={() => handleTabChange(tab.key)}
												className={cn(
													'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
													isActive
														? 'border-azul bg-azul text-white dark:border-azul-400'
														: 'border-border bg-background hover:bg-muted'
												)}
											>
												<span>{tab.label}</span>
												<span
													className={cn(
														'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
														isActive
															? 'bg-white/20 text-white'
															: tab.badgeClass
													)}
												>
													{tab.count}
												</span>
											</button>
										)
									})}
								</fieldset>

								<div className="flex flex-wrap items-center gap-2">
									{(activeTab === 'applied' || activeTab === 'pendingReview') &&
										currentTabCount > 0 && (
											<div className="relative w-full sm:w-64">
												<Search
													className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2"
													aria-hidden="true"
												/>
												<input
													type="search"
													value={searchTerm}
													onChange={event => {
														setSearchTerm(event.target.value)
														setPage(1)
													}}
													placeholder="Buscar fila, equipo, serial, IP..."
													className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul h-8 w-full rounded-lg border pr-3 pl-8 text-xs focus-visible:ring-2 focus-visible:outline-none"
												/>
											</div>
										)}

									{currentTabCount > 0 && (
										<button
											type="button"
											onClick={() => copyTsv(activeTab)}
											className="border-border hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
										>
											<Copy className="h-3.5 w-3.5" aria-hidden="true" />
											{copiedTab === activeTab
												? 'Copiado (TSV)'
												: 'Copiar (TSV)'}
										</button>
									)}
								</div>
							</div>

							{activeTab === 'applied' && (
								<div className="border-border overflow-x-auto rounded-lg border">
									<table className="w-full min-w-[760px] text-left text-sm">
										<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
											<tr>
												<th className="w-32 px-3 py-2.5 font-semibold">
													Fila / Acción
												</th>
												<th className="w-48 px-3 py-2.5 font-semibold">
													Equipo / Serial / IP
												</th>
												<th className="w-48 px-3 py-2.5 font-semibold">
													Ubicación
												</th>
												<th className="px-3 py-2.5 font-semibold">
													Diferencias / Alertas
												</th>
											</tr>
										</thead>
										<tbody className="divide-border divide-y">
											{paginatedApplied.length === 0 ? (
												<tr>
													<td
														colSpan={4}
														className="text-muted-foreground px-4 py-8 text-center text-sm"
													>
														No hay equipos aplicados para mostrar con el
														filtro actual.
													</td>
												</tr>
											) : (
												paginatedApplied.map(row => {
													const diffs = row.diffs ?? []
													const warnings = row.warnings ?? []
													const isExpanded = Boolean(
														expandedRows[row.rowNumber]
													)
													const visibleDiffs = isExpanded
														? diffs
														: diffs.slice(0, 3)
													const hiddenDiffCount =
														diffs.length - visibleDiffs.length
													const isCreate = row.action === 'CREATE'

													return (
														<tr
															key={`applied-${row.rowNumber}`}
															className="align-top"
														>
															<td className="space-y-1 px-3 py-3">
																<span className="block font-mono text-xs font-semibold">
																	#{row.rowNumber}
																</span>
																<Badge
																	variant={
																		isCreate
																			? 'success-soft'
																			: 'info-soft'
																	}
																	size="sm"
																>
																	{IMPORT_ACTION_LABELS[
																		row.action as ImportRowAction
																	] ?? row.action}
																</Badge>
															</td>
															<td className="space-y-0.5 px-3 py-3 text-xs">
																<p className="text-foreground font-semibold">
																	{row.computerName ?? '—'}
																</p>
																<p className="text-muted-foreground font-mono">
																	{row.serial ?? 'Sin serial'}
																</p>
																{row.ipAddress && (
																	<p className="text-muted-foreground font-mono">
																		{row.ipAddress}
																	</p>
																)}
															</td>
															<td className="px-3 py-3 text-xs break-words">
																{row.ubicacion ?? '—'}
															</td>
															<td className="space-y-1.5 px-3 py-3">
																{visibleDiffs.length > 0 && (
																	<div className="space-y-1">
																		{visibleDiffs.map(
																			(diff, idx) => (
																				<ReportDiffLine
																					key={`${diff.field}-${idx}`}
																					diff={diff}
																				/>
																			)
																		)}
																	</div>
																)}
																{diffs.length > 3 && (
																	<button
																		type="button"
																		onClick={() =>
																			toggleExpand(
																				row.rowNumber
																			)
																		}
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
																				Ver{' '}
																				{hiddenDiffCount}{' '}
																				cambio(s) más
																			</>
																		)}
																	</button>
																)}
																{warnings.map((warning, idx) => (
																	<p
																		key={`awarn-${idx}`}
																		className="text-xs text-amber-700 dark:text-amber-300"
																	>
																		⚠ {warning}
																	</p>
																))}
																{diffs.length === 0 &&
																	warnings.length === 0 && (
																		<span className="text-muted-foreground text-xs">
																			{isCreate
																				? 'Equipo creado con los datos del archivo'
																				: 'Actualización aplicada'}
																		</span>
																	)}
															</td>
														</tr>
													)
												})
											)}
										</tbody>
									</table>
								</div>
							)}

							{activeTab === 'pendingReview' && (
								<div className="border-border overflow-x-auto rounded-lg border">
									<table className="w-full min-w-[720px] text-left text-sm">
										<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
											<tr>
												<th className="w-20 px-3 py-2.5 font-semibold">
													Fila
												</th>
												<th className="w-52 px-3 py-2.5 font-semibold">
													Equipo / Serial / IP
												</th>
												<th className="w-48 px-3 py-2.5 font-semibold">
													Ubicación
												</th>
												<th className="px-3 py-2.5 font-semibold">
													Motivos / Alertas
												</th>
											</tr>
										</thead>
										<tbody className="divide-border divide-y">
											{paginatedPending.length === 0 ? (
												<tr>
													<td
														colSpan={4}
														className="text-muted-foreground px-4 py-8 text-center text-sm"
													>
														No hay filas pendientes de revisión con el
														filtro actual.
													</td>
												</tr>
											) : (
												paginatedPending.map(row => (
													<tr
														key={`pending-${row.rowNumber}`}
														className="align-top"
													>
														<td className="px-3 py-3 font-mono text-xs font-semibold">
															#{row.rowNumber}
														</td>
														<td className="space-y-0.5 px-3 py-3 text-xs">
															<p className="text-foreground font-semibold">
																{row.computerName ?? '—'}
															</p>
															<p className="text-muted-foreground font-mono">
																{row.serial ?? 'Sin serial'}
															</p>
															{row.ipAddress && (
																<p className="text-muted-foreground font-mono">
																	{row.ipAddress}
																</p>
															)}
														</td>
														<td className="px-3 py-3 text-xs break-words">
															{row.ubicacion ?? '—'}
														</td>
														<td className="space-y-1 px-3 py-3">
															{row.reasons.map((reason, idx) => (
																<p
																	key={`preason-${idx}`}
																	className="text-xs text-red-700 dark:text-red-300"
																>
																	• {reason}
																</p>
															))}
															{(row.warnings ?? []).map(
																(warning, idx) => (
																	<p
																		key={`pwarn-${idx}`}
																		className="text-xs text-amber-700 dark:text-amber-300"
																	>
																		⚠ {warning}
																	</p>
																)
															)}
														</td>
													</tr>
												))
											)}
										</tbody>
									</table>
								</div>
							)}

							{activeTab === 'unresolvedDependencies' && (
								<div className="border-border overflow-x-auto rounded-lg border">
									<table className="w-full min-w-[680px] text-left text-sm">
										<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
											<tr>
												<th className="w-40 px-3 py-2.5 font-semibold">
													Entidad
												</th>
												<th className="w-60 px-3 py-2.5 font-semibold">
													Valor en Excel
												</th>
												<th className="w-44 px-3 py-2.5 font-semibold">
													Filas afectadas
												</th>
												<th className="px-3 py-2.5 font-semibold">Motivo</th>
											</tr>
										</thead>
										<tbody className="divide-border divide-y">
											{unresolvedDeps.length === 0 ? (
												<tr>
													<td
														colSpan={4}
														className="text-muted-foreground px-4 py-8 text-center text-sm"
													>
														No quedaron dependencias sin resolver.
													</td>
												</tr>
											) : (
												unresolvedDeps.map(dep => (
													<tr
														key={buildDependencyKey(
															dep.entityType,
															dep.normalizedSource,
															dep.sourceValue
														)}
														className="align-top"
													>
														<td className="px-3 py-3">
															<Badge variant="info-soft" size="sm">
																{IMPORT_ALIAS_ENTITY_LABELS[
																	dep.entityType
																] ?? dep.entityType}
															</Badge>
														</td>
														<td className="px-3 py-3 text-xs font-semibold break-words">
															{dep.sourceValue}
														</td>
														<td className="px-3 py-3 text-xs">
															<p className="font-semibold">
																{dep.affectedRowsCount} fila(s)
															</p>
															{dep.sampleRowNumbers.length > 0 && (
																<p className="text-muted-foreground">
																	Ej. #
																	{dep.sampleRowNumbers
																		.slice(0, 5)
																		.join(', #')}
																</p>
															)}
														</td>
														<td className="text-muted-foreground px-3 py-3 text-xs">
															{dep.reason}
														</td>
													</tr>
												))
											)}
										</tbody>
									</table>
								</div>
							)}

							{activeTab === 'failed' && (
								<div className="border-border overflow-x-auto rounded-lg border">
									<table className="w-full min-w-[680px] text-left text-sm">
										<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
											<tr>
												<th className="w-20 px-3 py-2.5 font-semibold">
													Fila
												</th>
												<th className="w-28 px-3 py-2.5 font-semibold">
													Acción
												</th>
												<th className="w-40 px-3 py-2.5 font-semibold">
													Serial
												</th>
												<th className="w-40 px-3 py-2.5 font-semibold">
													Equipo
												</th>
												<th className="px-3 py-2.5 font-semibold">Error</th>
											</tr>
										</thead>
										<tbody className="divide-border divide-y">
											{failedRows.length === 0 ? (
												<tr>
													<td
														colSpan={5}
														className="px-4 py-8 text-center text-sm"
													>
														<span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
															<CheckCircle2
																className="h-4 w-4"
																aria-hidden="true"
															/>
															No hubo errores al aplicar las filas.
														</span>
													</td>
												</tr>
											) : (
												failedRows.map((row, index) => (
													<tr key={`failed-${row.rowNumber}-${index}`}>
														<td className="px-3 py-2.5 font-mono text-xs">
															#{row.rowNumber}
														</td>
														<td className="px-3 py-2.5">
															<Badge variant="danger-soft" size="sm">
																{row.action}
															</Badge>
														</td>
														<td className="px-3 py-2.5 font-mono text-xs">
															{row.serial ?? '—'}
														</td>
														<td className="px-3 py-2.5 text-xs font-medium">
															{row.computerName ?? '—'}
														</td>
														<td className="px-3 py-2.5 text-xs text-red-700 dark:text-red-300">
															<span className="inline-flex items-start gap-1.5">
																<XCircle
																	className="mt-0.5 h-3.5 w-3.5 shrink-0"
																	aria-hidden="true"
																/>
																{row.error}
															</span>
														</td>
													</tr>
												))
											)}
										</tbody>
									</table>
								</div>
							)}

							{(activeTab === 'applied' || activeTab === 'pendingReview') &&
								totalPages > 1 && (
									<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
										<span className="text-muted-foreground">
											Mostrando {(safePage - 1) * PAGE_SIZE + 1}–
											{Math.min(safePage * PAGE_SIZE, activeListLength)} de{' '}
											{activeListLength} fila(s)
										</span>
										<div className="flex items-center gap-1.5">
											<button
												type="button"
												disabled={safePage <= 1}
												onClick={() => setPage(p => Math.max(1, p - 1))}
												className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
											>
												<ChevronLeft
													className="h-3.5 w-3.5"
													aria-hidden="true"
												/>
												Anterior
											</button>
											<span className="px-2 font-medium">
												Página {safePage} / {totalPages}
											</span>
											<button
												type="button"
												disabled={safePage >= totalPages}
												onClick={() =>
													setPage(p => Math.min(totalPages, p + 1))
												}
												className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
											>
												Siguiente
												<ChevronRight
													className="h-3.5 w-3.5"
													aria-hidden="true"
												/>
											</button>
										</div>
									</div>
								)}
						</div>
					)}

					<div className="border-border flex justify-end border-t pt-4">
						<Button
							type="button"
							color="blue"
							size="content"
							buttonSize="medium"
							text="Nueva importación"
							onClick={onReset}
							icon={<RotateCcw className="h-4 w-4" aria-hidden />}
						/>
					</div>
				</CardContent>
			</Card>
		)
	}
)

ImportApplyReport.displayName = 'ImportApplyReport'
