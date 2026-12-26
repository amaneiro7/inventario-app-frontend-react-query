import { lazy, memo, Suspense, useMemo, useState } from 'react'
import { Activity, Clock, Play, RotateCcw, Star, Ticket, TrendingUp } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { SlaJobRunResultDto } from '@/entities/ticket/domain/ticket.types'
import {
	useTicketFullCatalog,
	useTicketPortalCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { useRunTicketSlaCheck, useTicketDashboard } from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Loading } from '@/shared/ui/Loading'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

function formatResolutionMinutes(minutes: number | null): string {
	if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return '—'
	if (minutes < 60) return `${Math.round(minutes)} min`
	if (minutes < 1440) return `${(minutes / 60).toFixed(1)} h`
	return `${(minutes / 1440).toFixed(1)} d`
}

export const TicketDashboardSection = memo(() => {
	const { hasPermission } = usePermissionCheck()
	const canManageCrossUnit = hasPermission(PERMISSIONS.TICKETS.MANAGE_CROSS_UNIT)
	const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
	const canReadFullCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)
	const canReadPortalCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)

	const [from, setFrom] = useState('')
	const [to, setTo] = useState('')
	const [areaId, setAreaId] = useState('')
	const [assignedUnidadId, setAssignedUnidadId] = useState('')
	const [lastJobResult, setLastJobResult] = useState<SlaJobRunResultDto | null>(null)

	const { data: fullCatalog } = useTicketFullCatalog(canReadFullCatalog)
	const { data: portalCatalog } = useTicketPortalCatalog(
		!canReadFullCatalog && canReadPortalCatalog
	)
	const areas = useMemo(
		() => (canReadFullCatalog ? fullCatalog?.areas : portalCatalog?.areas) ?? [],
		[canReadFullCatalog, fullCatalog?.areas, portalCatalog?.areas]
	)

	const { data, isLoading, isFetching } = useTicketDashboard({
		from: from || undefined,
		to: to || undefined,
		areaId: areaId || undefined,
		assignedUnidadId: assignedUnidadId || undefined
	})
	const runSlaCheck = useRunTicketSlaCheck()

	const hasFilters = Boolean(from || to || areaId || assignedUnidadId)

	const handleRunSlaJob = async () => {
		try {
			const res = await runSlaCheck.mutateAsync()
			setLastJobResult(res.data)
		} catch {
			// Notificado por el hook
		}
	}

	return (
		<div className="space-y-5">
			<Card>
				<CardContent className="space-y-4 p-5">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div>
							<h2 className="text-foreground text-base font-semibold">
								Dashboard SLA, CSAT y FCR
							</h2>
							<p className="text-muted-foreground text-xs">
								Métricas operativas por período, área y unidad.
								{isFetching && !isLoading ? ' · Actualizando...' : ''}
							</p>
						</div>

						{canManageCrossUnit && (
							<Button
								type="button"
								color="orange"
								size="content"
								buttonSize="small"
								text={
									runSlaCheck.isPending
										? 'Evaluando SLA...'
										: 'Ejecutar evaluador SLA y autocierre'
								}
								disabled={runSlaCheck.isPending}
								onClick={handleRunSlaJob}
								icon={
									runSlaCheck.isPending ? (
										<CircleSpinningIcon width={14} />
									) : (
										<Play className="h-3.5 w-3.5" aria-hidden />
									)
								}
							/>
						)}
					</div>

					<div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
						<div className="space-y-1">
							<label
								htmlFor="dash-from"
								className="text-muted-foreground block text-xs font-medium"
							>
								Desde
							</label>
							<input
								id="dash-from"
								type="date"
								value={from}
								onChange={event => setFrom(event.target.value)}
								className="border-border bg-background text-foreground h-9 w-full rounded-lg border px-2.5 text-xs"
							/>
						</div>
						<div className="space-y-1">
							<label
								htmlFor="dash-to"
								className="text-muted-foreground block text-xs font-medium"
							>
								Hasta
							</label>
							<input
								id="dash-to"
								type="date"
								value={to}
								onChange={event => setTo(event.target.value)}
								className="border-border bg-background text-foreground h-9 w-full rounded-lg border px-2.5 text-xs"
							/>
						</div>
						<div className="space-y-1">
							<label
								htmlFor="dash-area"
								className="text-muted-foreground block text-xs font-medium"
							>
								Área
							</label>
							<select
								id="dash-area"
								value={areaId}
								onChange={event => setAreaId(event.target.value)}
								className="border-border bg-background text-foreground h-9 w-full rounded-lg border px-2.5 text-xs font-medium"
							>
								<option value="">Todas las áreas</option>
								{areas.map(area => (
									<option key={area.id} value={area.id}>
										{area.name}
									</option>
								))}
							</select>
						</div>
						{canReadUnidades && (
							<Suspense fallback={<InputFallback />}>
								<UnidadCombobox
									method="search"
									name="dashUnidadId"
									label="Unidad"
									value={assignedUnidadId}
									handleChange={(_n, val) =>
										setAssignedUnidadId(String(val ?? ''))
									}
								/>
							</Suspense>
						)}
					</div>

					{hasFilters && (
						<div className="flex justify-end">
							<button
								type="button"
								onClick={() => {
									setFrom('')
									setTo('')
									setAreaId('')
									setAssignedUnidadId('')
								}}
								className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
							>
								<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
								Limpiar filtros
							</button>
						</div>
					)}

					{lastJobResult && (
						<div className="border-emerald-500/35 bg-emerald-500/10 flex flex-wrap items-center gap-3 rounded-lg border px-4 py-2.5 text-xs">
							<span className="font-semibold text-emerald-800 dark:text-emerald-300">
								Última evaluación SLA:
							</span>
							<span>Revisados: {lastJobResult.evaluatedSla}</span>
							<span>En riesgo: {lastJobResult.transitionedToAtRisk}</span>
							<span>Vencidos: {lastJobResult.transitionedToBreached}</span>
							<span>Autocerrados: {lastJobResult.autoClosed}</span>
							<span>
								Errores:{' '}
								{Array.isArray(lastJobResult.errors)
									? lastJobResult.errors.length
									: lastJobResult.errors}
							</span>
						</div>
					)}
				</CardContent>
			</Card>

			{isLoading || !data ? (
				<div className="py-12">
					<Loading />
				</div>
			) : (
				<>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
						<Card>
							<CardContent className="space-y-1 p-5">
								<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
									<span>Total Tickets</span>
									<Ticket className="h-4 w-4" aria-hidden="true" />
								</div>
								<p className="text-foreground text-3xl font-bold">
									{data.totals.total}
								</p>
								<p className="text-muted-foreground text-[11px]">
									Activos:{' '}
									{data.totals.pendingApproval +
										data.totals.open +
										data.totals.inProgress +
										data.totals.waitingUser}
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="space-y-1 p-5">
								<div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
									<span>Cumplimiento SLA</span>
									<Activity className="h-4 w-4" aria-hidden="true" />
								</div>
								<p className="text-emerald-700 dark:text-emerald-400 text-3xl font-bold">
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
									<Star className="h-4 w-4" aria-hidden="true" />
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
									<TrendingUp className="h-4 w-4" aria-hidden="true" />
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
									<Clock className="h-4 w-4" aria-hidden="true" />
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
													{TICKET_STATUS_LABELS[item.status] ??
														item.status}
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
													{TICKET_PRIORITY_LABELS[item.priority] ??
														item.priority}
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
								<CardTitle className="text-base">
									Plantillas más solicitadas
								</CardTitle>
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
												<th className="px-3 py-2 font-semibold">
													Vencidos SLA
												</th>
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
												<th className="px-3 py-2 font-semibold">
													Abiertos
												</th>
												<th className="px-3 py-2 font-semibold">
													Vencidos SLA
												</th>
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
														<td className="px-3 py-2">
															{row.openCount}
														</td>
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
				</>
			)}
		</div>
	)
})

TicketDashboardSection.displayName = 'TicketDashboardSection'
