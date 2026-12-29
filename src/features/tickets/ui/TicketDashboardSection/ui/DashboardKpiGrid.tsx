import { Icon } from '@/shared/ui/icon/Icon';
import { Card, CardContent } from '@/shared/ui/Card'
import { formatResolutionMinutes } from '../utils/formatResolutionMinutes'
import type { TicketDashboardDto } from '@/entities/ticket/domain/ticket.types'

interface DashboardKpiGridProps {
	data: TicketDashboardDto
}

/**
 * Grilla de indicadores clave (KPI) del dashboard de tickets.
 */
export const DashboardKpiGrid = ({ data }: DashboardKpiGridProps) => {
	const activeCount =
		data.totals.pendingApproval +
		data.totals.open +
		data.totals.inProgress +
		data.totals.waitingUser

	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
			<Card>
				<CardContent className="space-y-1 p-5">
					<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
						<span>Total Tickets</span>
						<Icon name='ticket' className="h-4 w-4" aria-hidden="true" />
					</div>
					<p className="text-foreground text-3xl font-bold">{data.totals.total}</p>
					<p className="text-muted-foreground text-[11px]">Activos: {activeCount}</p>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-1 p-5">
					<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
						<span>Cumplimiento SLA</span>
						<Icon name='activity' className="h-4 w-4" aria-hidden="true" />
					</div>
					<p className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
						{data.sla.complianceRatePercent}%
					</p>
					<p className="text-muted-foreground text-[11px]">
						Vencidos: {data.sla.breached} · Riesgo: {data.sla.atRisk}
					</p>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-1 p-5">
					<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
						<span>CSAT Promedio</span>
						<Icon name='star' className="h-4 w-4" aria-hidden="true" />
					</div>
					<p className="text-foreground text-3xl font-bold">
						{data.csat.averageRating !== null
							? `${data.csat.averageRating.toFixed(2)}`
							: '—'}
					</p>
					<p className="text-muted-foreground text-[11px]">
						{data.csat.responses} respuesta(s)
					</p>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-1 p-5">
					<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
						<span>1er Contacto (FCR)</span>
						<Icon name='trendingUp' className="h-4 w-4" aria-hidden="true" />
					</div>
					<p className="text-azul dark:text-azul-300 text-3xl font-bold">
						{data.fcr.fcrRatePercent}%
					</p>
					<p className="text-muted-foreground text-[11px]">
						{data.fcr.resolvedByFirstContact} de {data.fcr.resolvedTotal}
					</p>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-1 p-5">
					<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
						<span>Resolución Prom.</span>
						<Icon name='clock' className="h-4 w-4" aria-hidden="true" />
					</div>
					<p className="text-foreground text-3xl font-bold">
						{formatResolutionMinutes(data.avgResolutionMinutes)}
					</p>
					<p className="text-muted-foreground text-[11px]">
						SLA cumplidos: {data.sla.met}
					</p>
				</CardContent>
			</Card>
		</div>
	)
}
