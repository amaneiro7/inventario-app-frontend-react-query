import { memo } from 'react'
import type { ImportPreviewSummaryDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { cn } from '@/shared/lib/utils'

interface UploadPreviewSummaryCardsProps {
	summary: ImportPreviewSummaryDto
}

export const UploadPreviewSummaryCards = memo(({ summary }: UploadPreviewSummaryCardsProps) => {
	const hasUnresolved = summary.unresolvedDependenciesCount > 0

	const cards: Array<{
		title: string
		value: number
		cardClass?: string
		error?: boolean
	}> = [
		{ title: 'Total filas', value: summary.totalRows, cardClass: 'bg-muted/30' },
		{
			title: 'A crear',
			value: summary.toCreate,
			cardClass: 'border-emerald-500/30 bg-emerald-500/10'
		},
		{
			title: 'A actualizar',
			value: summary.toUpdate,
			cardClass: 'border-sky-500/30 bg-sky-500/10'
		},
		{ title: 'Sin cambios', value: summary.unchanged, cardClass: 'bg-muted/30' },
		{
			title: 'Revisión',
			value: summary.needsReview,
			cardClass: 'border-amber-500/30 bg-amber-500/10'
		},
		{
			title: 'Dependencias',
			value: summary.unresolvedDependenciesCount,
			cardClass: hasUnresolved
				? undefined
				: 'border-emerald-500/30 bg-emerald-500/10',
			error: hasUnresolved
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
})

UploadPreviewSummaryCards.displayName = 'UploadPreviewSummaryCards'
