import { memo } from 'react'
import type { DeviceImportApplyDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { cn } from '@/shared/lib/utils'

interface ImportReportSummaryCardsProps {
	summary: DeviceImportApplyDto['summary']
	hasFailures: boolean
}

export const ImportReportSummaryCards = memo(
	({ summary, hasFailures }: ImportReportSummaryCardsProps) => {
		return (
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
				<div className="border-border bg-muted/30 rounded-lg border p-3">
					<p className="text-muted-foreground text-xs">Evaluadas</p>
					<p className="mt-1 text-2xl font-bold">{summary.totalEvaluated}</p>
				</div>
				<div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
					<p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
						Creadas
					</p>
					<p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
						{summary.created}
					</p>
				</div>
				<div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3">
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
				<div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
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
		)
	}
)

ImportReportSummaryCards.displayName = 'ImportReportSummaryCards'
