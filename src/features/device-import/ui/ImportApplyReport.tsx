import { memo, useMemo, useState } from 'react'
import {
	AlertTriangle,
	CheckCircle2,
	Copy,
	RotateCcw,
	Search
} from 'lucide-react'
import type { DeviceImportApplyDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { cn } from '@/shared/lib/utils'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import Typography from '@/shared/ui/Typography'
import {
	buildReportTsv,
	filterAppliedRows,
	filterPendingRows,
	resolveDefaultReportTab,
	type ReportTab
} from '../model/importReportHelpers'
import { ImportReportSummaryCards } from './report/ImportReportSummaryCards'
import {
	AppliedRowsTable,
	FailedRowsTable,
	PendingReviewTable,
	UnresolvedDependenciesTable
} from './report/ImportReportTables'
import { ImportPaginationBar } from './shared/ImportPaginationBar'

const PAGE_SIZE = 50

interface ImportApplyReportProps {
	applyResult: DeviceImportApplyDto
	onReset: () => void
	onOpenErrorsSheet: () => void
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

		const [activeTab, setActiveTab] = useState<ReportTab>(() =>
			resolveDefaultReportTab(applyResult)
		)
		const [searchTerm, setSearchTerm] = useState('')
		const [page, setPage] = useState(1)
		const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({})
		const [copiedTab, setCopiedTab] = useState<ReportTab | null>(null)

		const hasFailures = summary.failed > 0

		const filteredApplied = useMemo(
			() => filterAppliedRows(appliedRows, searchTerm),
			[appliedRows, searchTerm]
		)

		const filteredPending = useMemo(
			() => filterPendingRows(pendingRows, searchTerm),
			[pendingRows, searchTerm]
		)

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
			const tsv = buildReportTsv(tab, applyResult)
			if (!tsv) return
			try {
				await navigator.clipboard.writeText(tsv)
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
								<Typography variant="h4" weight="semibold" color="foreground">
									{hasFailures
										? 'Importación completada con errores parciales'
										: 'Importación completada correctamente'}
								</Typography>
								<Typography
									variant="p"
									option="small"
									color="gray-600"
									className="dark:text-slate-400"
								>
									Hoja procesada: <strong>{applyResult.sheetName}</strong>. Alias
									persistidos en el diccionario:{' '}
									<strong>{applyResult.persistedAliasesCount}</strong>.
								</Typography>
							</div>
						</div>
						{applyResult.errorsSheet && applyResult.errorsSheet.totalRows > 0 && (
							<button
								type="button"
								onClick={onOpenErrorsSheet}
								className="bg-background inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-500/10 dark:text-amber-200"
							>
								<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
								Ver Hoja Errores ({applyResult.errorsSheet.totalRows})
							</button>
						)}
					</div>

					<ImportReportSummaryCards summary={summary} hasFailures={hasFailures} />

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
														? 'border-azul bg-azul dark:border-azul-400 text-white'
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
											onClick={() => void copyTsv(activeTab)}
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
								<AppliedRowsTable
									rows={paginatedApplied}
									expandedRows={expandedRows}
									onToggleExpand={toggleExpand}
								/>
							)}

							{activeTab === 'pendingReview' && (
								<PendingReviewTable rows={paginatedPending} />
							)}

							{activeTab === 'unresolvedDependencies' && (
								<UnresolvedDependenciesTable dependencies={unresolvedDeps} />
							)}

							{activeTab === 'failed' && <FailedRowsTable rows={failedRows} />}

							{(activeTab === 'applied' || activeTab === 'pendingReview') && (
								<ImportPaginationBar
									page={safePage}
									totalPages={totalPages}
									pageSize={PAGE_SIZE}
									totalItems={activeListLength}
									onPageChange={setPage}
								/>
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
