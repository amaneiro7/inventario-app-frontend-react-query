import { memo } from 'react'
import { ArrowRight, Cpu, HardDrive, MemoryStick, Wrench } from 'lucide-react'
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
				className="dark:border-border dark:bg-card rounded-lg border border-slate-200 bg-white p-4 shadow-xs"
			>
				<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<Wrench className="text-azul dark:text-azul-300 h-4 w-4 shrink-0" />
						<Typography
							variant="h4"
							className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200"
						>
							Planificación de Upgrades y Reemplazos
						</Typography>
					</div>
					<span className="text-xs text-slate-500 dark:text-slate-400">
						Base evaluada:{' '}
						<strong className="text-slate-800 dark:text-slate-100">{total}</strong>{' '}
						equipo(s)
					</span>
				</div>

				<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
					{/* Tarjeta 1: Recuperables por Upgrade */}
					<div className="flex flex-col justify-between rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
						<div>
							<div className="flex items-center justify-between gap-2">
								<span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
									Recuperables por Upgrade
								</span>
								<span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-100">
									{recoverablePct}%
								</span>
							</div>
							<p className="mt-1 text-2xl font-bold text-amber-950 dark:text-amber-100">
								{isLoading ? '...' : recoverable}
							</p>
							<p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
								CPU aprobado; solo requieren ampliar RAM y/o Disco.
							</p>
						</div>

						{onApplyFilter && (
							<button
								type="button"
								disabled={isLoading || recoverable === 0}
								onClick={() =>
									onApplyFilter({
										isProcessorApto: 'true',
										isApto: 'false',
										isRamApto: undefined,
										isDiskApto: undefined
									})
								}
								className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold text-amber-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-amber-300"
							>
								<span>Ver en tabla</span>
								<ArrowRight className="h-3.5 w-3.5" />
							</button>
						)}
					</div>

					{/* Tarjeta 2: Requieren Reemplazo */}
					<div className="flex flex-col justify-between rounded-lg border border-rose-200 bg-rose-50/70 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/30">
						<div>
							<div className="flex items-center justify-between gap-2">
								<span className="flex items-center gap-1 text-xs font-semibold text-rose-900 dark:text-rose-200">
									<Cpu className="h-3.5 w-3.5" />
									<span>Requieren Reemplazo</span>
								</span>
								<span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800 dark:bg-rose-900/60 dark:text-rose-100">
									{replacementPct}%
								</span>
							</div>
							<p className="mt-1 text-2xl font-bold text-rose-950 dark:text-rose-100">
								{isLoading ? '...' : needsReplacement}
							</p>
							<p className="mt-1 text-xs text-rose-800 dark:text-rose-300">
								Procesador fuera de la lista aprobada.
							</p>
						</div>

						{onApplyFilter && (
							<button
								type="button"
								disabled={isLoading || needsReplacement === 0}
								onClick={() =>
									onApplyFilter({
										isProcessorApto: 'false',
										isApto: undefined,
										isRamApto: undefined,
										isDiskApto: undefined
									})
								}
								className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold text-rose-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-300"
							>
								<span>Ver en tabla</span>
								<ArrowRight className="h-3.5 w-3.5" />
							</button>
						)}
					</div>

					{/* Tarjeta 3: Focos de Insumos (RAM / Disco) */}
					<div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
						<div>
							<span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
								Focos de Insumos (RAM / Disco)
							</span>
							<div className="mt-2 space-y-1.5 text-xs">
								<div className="flex items-center justify-between">
									<span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
										<MemoryStick className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
										<span>RAM &lt; {rules?.minRamGb ?? '-'} GB</span>
									</span>
									<strong className="text-slate-900 dark:text-slate-100">
										{isLoading ? '...' : ramDeficit} equipo(s)
									</strong>
								</div>
								<div className="flex items-center justify-between">
									<span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
										<HardDrive className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
										<span>Disco &lt; {rules?.minDiskGb ?? '-'} GB</span>
									</span>
									<strong className="text-slate-900 dark:text-slate-100">
										{isLoading ? '...' : diskDeficit} equipo(s)
									</strong>
								</div>
							</div>
						</div>

						{onApplyFilter && (
							<div className="mt-3 flex flex-wrap gap-2">
								<button
									type="button"
									disabled={isLoading || recoverable === 0}
									onClick={() =>
										onApplyFilter({
											isProcessorApto: 'true',
											isRamApto: 'false',
											isApto: undefined,
											isDiskApto: undefined
										})
									}
									className="cursor-pointer rounded border border-sky-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-sky-800 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-sky-950/60"
								>
									CPU OK + Falta RAM
								</button>
								<button
									type="button"
									disabled={isLoading || recoverable === 0}
									onClick={() =>
										onApplyFilter({
											isProcessorApto: 'true',
											isDiskApto: 'false',
											isApto: undefined,
											isRamApto: undefined
										})
									}
									className="cursor-pointer rounded border border-sky-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-sky-800 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-sky-950/60"
								>
									CPU OK + Falta Disco
								</button>
							</div>
						)}
					</div>
				</div>
			</section>
		)
	}
)

UpgradePlanningSection.displayName = 'UpgradePlanningSection'
