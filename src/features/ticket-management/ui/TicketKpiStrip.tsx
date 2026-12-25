import { cn } from '@/shared/lib/utils'
import { type summarizeTickets } from '../model/ticketFilters'

interface TicketKpiStripProps {
	summary: ReturnType<typeof summarizeTickets>
}

export function TicketKpiStrip({ summary }: TicketKpiStripProps) {
	const kpiCards = [
		{ label: 'Total tickets', value: summary.total, tone: 'text-foreground' },
		{ label: 'Abiertos / Proceso', value: summary.open, tone: 'text-status-info' },
		{ label: 'SLA vencidos', value: summary.overdue, tone: 'text-status-danger' },
		{
			label: 'Alta / Urgente',
			value: summary.highPriority,
			tone: 'text-amber-700 dark:text-amber-300'
		},
		{ label: 'Finalizados', value: summary.closed, tone: 'text-status-success' }
	]

	return (
		<section
			aria-label="Resumen de tickets"
			className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
		>
			{kpiCards.map(card => (
				<div
					key={card.label}
					className="bg-card border-border/70 flex flex-col gap-1 rounded-xl border p-3.5 shadow-xs"
				>
					<span className="text-muted-foreground text-xs font-medium">{card.label}</span>
					<span className={cn('text-xl font-bold tracking-tight', card.tone)}>
						{card.value}
					</span>
				</div>
			))}
		</section>
	)
}
