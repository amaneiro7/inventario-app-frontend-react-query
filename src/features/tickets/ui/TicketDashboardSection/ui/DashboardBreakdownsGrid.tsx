import {
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDashboardDto } from '@/entities/ticket/domain/ticket.types'
import { Badge } from '@/shared/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card'

interface DashboardBreakdownsGridProps {
	data: TicketDashboardDto
}

/**
 * Grilla de desgloses del dashboard: estado, prioridad, CSAT, plantillas más
 * solicitadas, resumen por área y carga por unidad.
 */
export const DashboardBreakdownsGrid = ({ data }: DashboardBreakdownsGridProps) => {
	return (
		<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">Tickets por Estado</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2.5 text-xs">
					{data.byStatus.map(item => {
						const pct =
							data.totals.total > 0
								? Math.round((item.count / data.totals.total) * 100)
								: 0
						return (
							<div key={item.status} className="space-y-1">
								<div className="flex justify-between gap-2">
									<span className="font-medium">
										{TICKET_STATUS_LABELS[item.status] ?? item.status}
									</span>
									<span className="text-muted-foreground">
										{item.count} ({pct}%)
									</span>
								</div>
								<div className="bg-muted h-2 overflow-hidden rounded-full">
									<div
										className="bg-azul h-full rounded-full"
										style={{ width: `${pct}%` }}
									/>
								</div>
							</div>
						)
					})}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">Tickets por Prioridad</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2.5 text-xs">
					{data.byPriority.map(item => {
						const pct =
							data.totals.total > 0
								? Math.round((item.count / data.totals.total) * 100)
								: 0
						return (
							<div key={item.priority} className="space-y-1">
								<div className="flex justify-between gap-2">
									<span className="font-medium">
										{TICKET_PRIORITY_LABELS[item.priority] ?? item.priority}
									</span>
									<span className="text-muted-foreground">
										{item.count} ({pct}%)
									</span>
								</div>
								<div className="bg-muted h-2 overflow-hidden rounded-full">
									<div
										className="bg-naranja h-full rounded-full"
										style={{ width: `${pct}%` }}
									/>
								</div>
							</div>
						)
					})}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">Distribución CSAT</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2.5 text-xs">
					{(['5', '4', '3', '2', '1'] as const).map(star => {
						const count = data.csat.distribution[star] ?? 0
						const pct =
							data.csat.responses > 0
								? Math.round((count / data.csat.responses) * 100)
								: 0
						return (
							<div key={star} className="space-y-1">
								<div className="flex justify-between gap-2">
									<span className="font-medium">
										{star} estrella{star === '1' ? '' : 's'}
									</span>
									<span className="text-muted-foreground">
										{count} ({pct}%)
									</span>
								</div>
								<div className="bg-muted h-2 overflow-hidden rounded-full">
									<div
										className="h-full rounded-full bg-amber-500"
										style={{ width: `${pct}%` }}
									/>
								</div>
							</div>
						)
					})}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">Plantillas más solicitadas</CardTitle>
				</CardHeader>
				<CardContent>
					{data.topTemplates.length === 0 ? (
						<p className="text-muted-foreground text-xs">
							Sin datos para el período seleccionado.
						</p>
					) : (
						<ul className="divide-border divide-y text-xs">
							{data.topTemplates.map(tpl => (
								<li
									key={tpl.templateId}
									className="flex items-center justify-between gap-3 py-2"
								>
									<span className="truncate font-medium">
										{tpl.templateName}
									</span>
									<Badge variant="info-soft" size="sm">
										{tpl.count}
									</Badge>
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">Resumen por Área</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="border-border overflow-x-auto rounded-lg border">
						<table className="w-full text-left text-xs">
							<thead className="bg-muted/60 text-muted-foreground uppercase">
								<tr>
									<th className="px-3 py-2 font-semibold">Área</th>
									<th className="px-3 py-2 font-semibold">Total</th>
									<th className="px-3 py-2 font-semibold">Vencidos SLA</th>
								</tr>
							</thead>
							<tbody className="divide-border divide-y">
								{data.byArea.length === 0 ? (
									<tr>
										<td
											colSpan={3}
											className="text-muted-foreground px-3 py-4 text-center"
										>
											Sin datos.
										</td>
									</tr>
								) : (
									data.byArea.map(row => (
										<tr key={row.areaId}>
											<td className="px-3 py-2 font-medium">
												{row.areaName}{' '}
												<span className="text-muted-foreground font-mono text-[11px]">
													({row.areaCode})
												</span>
											</td>
											<td className="px-3 py-2">{row.count}</td>
											<td className="px-3 py-2">
												<Badge
													variant={
														row.breached > 0
															? 'danger-soft'
															: 'success-soft'
													}
													size="sm"
												>
													{row.breached}
												</Badge>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">Carga por Unidad</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="border-border overflow-x-auto rounded-lg border">
						<table className="w-full text-left text-xs">
							<thead className="bg-muted/60 text-muted-foreground uppercase">
								<tr>
									<th className="px-3 py-2 font-semibold">Unidad</th>
									<th className="px-3 py-2 font-semibold">Abiertos</th>
									<th className="px-3 py-2 font-semibold">Vencidos SLA</th>
								</tr>
							</thead>
							<tbody className="divide-border divide-y">
								{data.byUnidad.length === 0 ? (
									<tr>
										<td
											colSpan={3}
											className="text-muted-foreground px-3 py-4 text-center"
										>
											Sin datos.
										</td>
									</tr>
								) : (
									data.byUnidad.map((row, index) => (
										<tr key={row.unidadId ?? `none-${index}`}>
											<td className="px-3 py-2 font-medium">
												{row.unidadName ?? 'Sin asignar'}
											</td>
											<td className="px-3 py-2">{row.openCount}</td>
											<td className="px-3 py-2">
												<Badge
													variant={
														row.breachedCount > 0
															? 'danger-soft'
															: 'success-soft'
													}
													size="sm"
												>
													{row.breachedCount}
												</Badge>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
