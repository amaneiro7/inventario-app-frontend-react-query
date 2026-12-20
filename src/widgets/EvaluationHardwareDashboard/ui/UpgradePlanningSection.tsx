import { memo } from 'react'
import { ArrowRight, Cpu, HardDrive, MemoryStick, Wrench } from 'lucide-react'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import Typography from '@/shared/ui/Typography'
import { type EvaluationHardwareDashboardFilters } from '@/entities/devices/deviceEvaluation/application/createEvaluationHardwareQueryParams'
import { type EvaluationHardwareDashboardResponse } from '@/entities/devices/deviceEvaluation/domain/dto/EvaluationHardwareDashboard.dto'

interface UpgradePlanningSectionProps {
	summary?: EvaluationHardwareDashboardResponse['summary']
	rules?: EvaluationHardwareDashboardResponse['migrationRule']
	isLoading?: boolean
	onApplyFilter?: (filters: Partial<EvaluationHardwareDashboardFilters>) => void
}

export const UpgradePlanningSection = memo(
	({ summary, rules, isLoading = false, onApplyFilter }: UpgradePlanningSectionProps) => {
		const total = summary?.total ?? 0
		const apto = summary?.apto ?? 0
		const ramOk = summary?.isRamOk ?? 0
		const diskOk = summary?.isDiskOk ?? 0
		const cpuOk = summary?.isProcessorOk ?? 0

		const recoverable = Math.max(0, cpuOk - apto)
		const needsReplacement = Math.max(0, total - cpuOk)
		const ramDeficit = Math.max(0, total - ramOk)
		const diskDeficit = Math.max(0, total - diskOk)

		const recoverablePct = total > 0 ? Math.round((recoverable / total) * 100) : 0
		const replacementPct = total > 0 ? Math.round((needsReplacement / total) * 100) : 0

		return (
			<section
				aria-label="Planificación de Upgrades y Reemplazos"
				className="border-border bg-card rounded-lg border p-4 shadow-xs"
			>
				<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<Wrench
							className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
							aria-hidden="true"
						/>
						<Typography
							variant="h4"
							className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200"
						>
							Planificación de Upgrades y Reemplazos
						</Typography>
					</div>
					<span className="text-muted-foreground text-xs">
						Base evaluada: <strong className="text-foreground">{total}</strong>{' '}
						equipo(s)
					</span>
				</div>

				<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
					{/* Tarjeta 1: Recuperables por Upgrade */}
					<div className="border-status-warning/35 bg-status-warning-soft flex flex-col justify-between rounded-lg border p-3.5">
						<div>
							<div className="flex items-center justify-between gap-2">
								<span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
									Recuperables por Upgrade
								</span>
								<Badge variant="warning-soft" size="sm">
									{recoverablePct}%
								</Badge>
							</div>
							<p className="mt-1 text-2xl font-bold text-amber-950 dark:text-amber-100">
								{isLoading ? '...' : recoverable}
							</p>
							<p className="mt-1 text-xs text-amber-900 dark:text-amber-300">
								CPU aprobado; solo requieren ampliar RAM y/o Disco.
							</p>
						</div>

						{onApplyFilter && (
							<Button
								type="button"
								text="Ver en tabla"
								color="ghost"
								size="content"
								buttonSize="small"
								disabled={isLoading || recoverable === 0}
								icon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
								className="mt-3 flex-row-reverse px-1 text-xs font-semibold text-amber-950 hover:bg-amber-200/40 dark:text-amber-200 dark:hover:bg-amber-900/40"
								onClick={() =>
									onApplyFilter({
										isProcessorApto: 'true',
										isApto: 'false',
										isRamApto: undefined,
										isDiskApto: undefined
									})
								}
							/>
						)}
					</div>

					{/* Tarjeta 2: Requieren Reemplazo */}
					<div className="border-status-danger/35 bg-status-danger-soft flex flex-col justify-between rounded-lg border p-3.5">
						<div>
							<div className="flex items-center justify-between gap-2">
								<span className="flex items-center gap-1 text-xs font-semibold text-rose-900 dark:text-rose-200">
									<Cpu className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Requieren Reemplazo</span>
								</span>
								<Badge variant="danger-soft" size="sm">
									{replacementPct}%
								</Badge>
							</div>
							<p className="mt-1 text-2xl font-bold text-rose-950 dark:text-rose-100">
								{isLoading ? '...' : needsReplacement}
							</p>
							<p className="mt-1 text-xs text-rose-900 dark:text-rose-300">
								Procesador fuera de la lista aprobada.
							</p>
						</div>

						{onApplyFilter && (
							<Button
								type="button"
								text="Ver en tabla"
								color="ghost"
								size="content"
								buttonSize="small"
								disabled={isLoading || needsReplacement === 0}
								icon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
								className="mt-3 flex-row-reverse px-1 text-xs font-semibold text-rose-950 hover:bg-rose-200/40 dark:text-rose-200 dark:hover:bg-rose-900/40"
								onClick={() =>
									onApplyFilter({
										isProcessorApto: 'false',
										isApto: undefined,
										isRamApto: undefined,
										isDiskApto: undefined
									})
								}
							/>
						)}
					</div>

					{/* Tarjeta 3: Focos de Insumos (RAM / Disco) */}
					<div className="border-border bg-surface-subtle flex flex-col justify-between rounded-lg border p-3.5">
						<div>
							<span className="text-foreground text-xs font-semibold">
								Focos de Insumos (RAM / Disco)
							</span>
							<div className="mt-2 space-y-1.5 text-xs">
								<div className="flex items-center justify-between">
									<span className="text-muted-foreground flex items-center gap-1.5">
										<MemoryStick
											className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400"
											aria-hidden="true"
										/>
										<span>RAM &lt; {rules?.minRamGb ?? '-'} GB</span>
									</span>
									<strong className="text-foreground">
										{isLoading ? '...' : ramDeficit} equipo(s)
									</strong>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-muted-foreground flex items-center gap-1.5">
										<HardDrive
											className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400"
											aria-hidden="true"
										/>
										<span>Disco &lt; {rules?.minDiskGb ?? '-'} GB</span>
									</span>
									<strong className="text-foreground">
										{isLoading ? '...' : diskDeficit} equipo(s)
									</strong>
								</div>
							</div>
						</div>

						{onApplyFilter && (
							<div className="mt-3 flex flex-wrap gap-2">
								<Button
									type="button"
									text="CPU OK + Falta RAM"
									color="outline"
									size="content"
									buttonSize="small"
									disabled={isLoading || recoverable === 0}
									className="text-[11px]"
									onClick={() =>
										onApplyFilter({
											isProcessorApto: 'true',
											isRamApto: 'false',
											isApto: undefined,
											isDiskApto: undefined
										})
									}
								/>
								<Button
									type="button"
									text="CPU OK + Falta Disco"
									color="outline"
									size="content"
									buttonSize="small"
									disabled={isLoading || recoverable === 0}
									className="text-[11px]"
									onClick={() =>
										onApplyFilter({
											isProcessorApto: 'true',
											isDiskApto: 'false',
											isApto: undefined,
											isRamApto: undefined
										})
									}
								/>
							</div>
						)}
					</div>
				</div>
			</section>
		)
	}
)

UpgradePlanningSection.displayName = 'UpgradePlanningSection'
