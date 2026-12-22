import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'
import { historyActionConfig } from '@/entities/history/infra/ui/historyActionConfig'
import { Badge } from '@/shared/ui/Badge'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { Icon } from '@/shared/ui/icon/Icon'
import {
	resolveHistoryEntityTypeLabel,
	resolveHistoryUserName
} from '@/entities/history/lib/historyEntityHelpers'
import {
	formatDetailDateTime,
	sortHistoryEntries
} from '../model/detailFormatters'

interface EntityHistoryCardProps {
	history?: HistoryDto[] | null
	emptyMessage?: string
	className?: string
}

export function EntityHistoryCard({
	history,
	emptyMessage = 'Sin movimientos registrados en el historial.',
	className
}: EntityHistoryCardProps) {
	const entries = sortHistoryEntries(history)

	return (
		<CardDetail
			title={`Historial de cambios (${entries.length})`}
			icon={<Icon name="history" aria-hidden="true" className="h-5 w-5" />}
			className={className}
		>
			{entries.length === 0 ? (
				<p className="text-muted-foreground text-xs">{emptyMessage}</p>
			) : (
				<ul className="divide-border divide-y">
					{entries.slice(0, 12).map(entry => {
						const config = historyActionConfig[entry.action]
						const changedFields = entry.cambios ? Object.keys(entry.cambios) : []

						return (
							<li
								key={entry.id}
								className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0"
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant={config?.variant ?? 'neutral'} size="sm">
											{config?.text ?? entry.action}
										</Badge>
										{entry.entityType && (
											<Badge variant="outline" size="sm">
												{resolveHistoryEntityTypeLabel(entry.entityType)}
											</Badge>
										)}
										<span className="text-foreground text-xs font-medium">
											{resolveHistoryUserName(entry)}
										</span>
									</div>
									<span className="text-muted-foreground text-[11px]">
										{formatDetailDateTime(entry.updatedAt || entry.createdAt)}
									</span>
								</div>
								{changedFields.length > 0 && (
									<p className="text-muted-foreground text-[11px]">
										Campos: {changedFields.join(', ')}
									</p>
								)}
							</li>
						)
					})}
				</ul>
			)}
		</CardDetail>
	)
}
