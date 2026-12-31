import { memo } from 'react'
import type { DeviceImportApplyDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { cn } from '@/shared/lib/utils'

interface ImportReportSummaryCardsProps {
	summary: DeviceImportApplyDto['summary']
	hasFailures: boolean
}

export const ImportReportSummaryCards = memo(
	({ summary, hasFailures }: ImportReportSummaryCardsProps) => {
		const cards: Array<{
			title: string
			value: number
			cardClass?: string
			error?: boolean
		}> = [
			{ title: 'Evaluadas', value: summary.totalEvaluated, cardClass: 'bg-muted/30' },
			{
				title: 'Creadas',
				value: summary.created,
				cardClass: 'border-emerald-500/30 bg-emerald-500/10'
			},
			{
				title: 'Actualizadas',
				value: summary.updated,
				cardClass: 'border-sky-500/30 bg-sky-500/10'
			},
			{ title: 'Sin cambios', value: summary.skippedUnchanged, cardClass: 'bg-muted/30' },
			{
				title: 'Omit. revisión',
				value: summary.skippedNeedsReview,
				cardClass: 'border-amber-500/30 bg-amber-500/10'
			},
			{
				title: 'Fallidas',
				value: summary.failed,
				cardClass: hasFailures ? undefined : 'bg-muted/30',
				error: hasFailures
			}
		]

		return (
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
				{cards.map(card => (
					<BasicStatCard
						key={card.title}
						title={card.title}
						value={card.value}
						error={card.error}
						className={cn('p-3 shadow-none', card.cardClass)}
					/>
				))}
			</div>
		)
	}
)

ImportReportSummaryCards.displayName = 'ImportReportSummaryCards'
