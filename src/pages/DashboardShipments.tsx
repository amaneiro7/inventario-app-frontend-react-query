import { useShipmentDashboard } from '@/entities/shipment/infra/hooks/useShipmentDashboard'
import { getShipmentStatusText } from '@/entities/shipment/infra/ui/GetShipmentStatusText'
import { type StatusEnum } from '@/entities/shipment/domain/value-object/ShipmentStatus'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { Icon } from '@/shared/ui/icon/Icon'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'

/**
 * Dashboard logístico con métricas de envíos, destinos principales y carga en tránsito.
 */
export default function DashboardShipments() {
	const { data, isLoading, isError, refetch } = useShipmentDashboard(true)

	const totals = data?.totals
	const maxMonthlyCount = Math.max(1, ...(data?.monthlyShipments.map(m => m.count) ?? [1]))

	return (
		<>
			<Seo
				title="Dashboard Logístico"
				description="Métricas operativas de envíos, despachos mensuales, destinos frecuentes y envíos en tránsito."
			/>
			<DynamicBreadcrumb segments={['Tableros y Monitoreo', 'Dashboard Logístico']} />
			<PageTitle title="Dashboard Logístico de Envíos" />

			<DetailsWrapper>
				{isError ? (
					<Alert variant="destructive">
						<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h2">No se pudo cargar el dashboard logístico</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>Verifica tu conexión e intenta nuevamente.</span>
							<Button
								type="button"
								color="red"
								size="content"
								buttonSize="small"
								text="Reintentar"
								onClick={() => void refetch()}
							/>
						</AlertDescription>
					</Alert>
				) : (
					<div className="space-y-4">
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
							<BasicStatCard
								title="Envíos totales"
								value={totals?.totalShipments ?? 0}
								desc={`${totals?.totalDevicesShipped ?? 0} equipos movilizados`}
								loading={isLoading}
								icon={
									<Icon
										name="package"
										aria-hidden="true"
										className="text-azul dark:text-azul-300 h-4 w-4"
									/>
								}
							/>
							<BasicStatCard
								title="En tránsito"
								value={totals?.inTransitShipments ?? 0}
								desc={`${totals?.pendingShipments ?? 0} pendientes de despacho`}
								loading={isLoading}
								icon={
									<Icon
										name="truck"
										aria-hidden="true"
										className="h-4 w-4 text-amber-600 dark:text-amber-400"
									/>
								}
							/>
							<BasicStatCard
								title="Entregados"
								value={totals?.deliveredShipments ?? 0}
								desc="Recepciones confirmadas"
								loading={isLoading}
								icon={
									<Icon
										name="checkCircle2"
										aria-hidden="true"
										className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
									/>
								}
							/>
							<BasicStatCard
								title="Cancelados"
								value={totals?.cancelledShipments ?? 0}
								desc="Envíos anulados"
								loading={isLoading}
								icon={
									<Icon
										name="xCircle"
										aria-hidden="true"
										className="text-rojo h-4 w-4 dark:text-red-400"
									/>
								}
							/>
						</div>

						<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
							<DetailsBoxWrapper>
								<div className="space-y-3">
									<h2 className="text-foreground text-sm font-semibold">
										Envíos por estatus y motivo
									</h2>
									{isLoading ? (
										<div className="bg-muted h-12 w-full animate-pulse rounded-lg" />
									) : (
										<div className="space-y-2">
											<div className="flex flex-wrap gap-2">
												{data?.shipmentsByStatus.map(item => (
													<Badge
														key={`st-${item.key}`}
														variant="info-soft"
														size="sm"
													>
														{getShipmentStatusText(
															item.key as StatusEnum
														)}
														: {item.count}
													</Badge>
												))}
											</div>
											<div className="flex flex-wrap gap-2">
												{data?.shipmentsByReason.map(item => (
													<Badge
														key={`rs-${item.key}`}
														variant="neutral"
														size="sm"
													>
														{item.key}: {item.count}
													</Badge>
												))}
											</div>
										</div>
									)}
								</div>
							</DetailsBoxWrapper>

							<DetailsBoxWrapper>
								<div className="space-y-3">
									<h2 className="text-foreground text-sm font-semibold">
										Tendencia mensual (últimos 6 meses)
									</h2>
									{isLoading ? (
										<div className="bg-muted h-24 w-full animate-pulse rounded-lg" />
									) : (data?.monthlyShipments.length ?? 0) === 0 ? (
										<p className="text-muted-foreground text-xs">
											Sin envíos registrados en los últimos 6 meses.
										</p>
									) : (
										<div className="space-y-2">
											{data?.monthlyShipments.map(item => (
												<div
													key={item.month}
													className="flex items-center gap-3 text-xs"
												>
													<span className="text-muted-foreground w-16 shrink-0 font-mono">
														{item.month}
													</span>
													<div className="bg-muted h-2.5 flex-1 overflow-hidden rounded-full">
														<div
															className="bg-azul dark:bg-azul-400 h-full rounded-full"
															style={{
																width: `${Math.round((item.count / maxMonthlyCount) * 100)}%`
															}}
														/>
													</div>
													<span className="w-8 shrink-0 text-right font-semibold">
														{item.count}
													</span>
												</div>
											))}
										</div>
									)}
								</div>
							</DetailsBoxWrapper>
						</div>

						<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
							<DetailsBoxWrapper>
								<div className="space-y-3">
									<div className="flex items-center justify-between gap-2">
										<h2 className="text-foreground text-sm font-semibold">
											Envíos en tránsito
										</h2>
										<Badge variant="warning-soft" size="sm">
											{data?.inTransitList.length ?? 0}
										</Badge>
									</div>
									<div className="overflow-x-auto">
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead size="small">Código</TableHead>
													<TableHead size="large">Destino</TableHead>
													<TableHead size="small">Fecha</TableHead>
													<TableHead size="small">Guía</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{isLoading ? (
													<TableRow>
														<TableCell size="auto" colSpan={4}>
															<div className="bg-muted h-4 w-full animate-pulse rounded" />
														</TableCell>
													</TableRow>
												) : (data?.inTransitList.length ?? 0) === 0 ? (
													<TableCellEmpty />
												) : (
													data?.inTransitList.map(item => (
														<TableRow key={item.id}>
															<TableCell
																size="small"
																className="font-mono text-xs font-semibold"
															>
																{item.shipmentCode}
															</TableCell>
															<TableCell size="large">
																{item.destinationSiteName}
															</TableCell>
															<TableCell size="small" className="text-xs">
																{formatIsoDate(item.shipmentDate)}
															</TableCell>
															<TableCell
																size="small"
																className="font-mono text-xs"
															>
																{item.trackingNumber || '—'}
															</TableCell>
														</TableRow>
													))
												)}
											</TableBody>
										</Table>
									</div>
								</div>
							</DetailsBoxWrapper>

							<DetailsBoxWrapper>
								<div className="space-y-3">
									<div className="flex items-center justify-between gap-2">
										<h2 className="text-foreground text-sm font-semibold">
											Principales destinos
										</h2>
										<Badge variant="neutral" size="sm">
											Top {data?.topDestinations.length ?? 0}
										</Badge>
									</div>
									<div className="overflow-x-auto">
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead size="large">Sede / Destino</TableHead>
													<TableHead size="small" className="text-right">
														Envíos
													</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{isLoading ? (
													<TableRow>
														<TableCell size="auto" colSpan={2}>
															<div className="bg-muted h-4 w-full animate-pulse rounded" />
														</TableCell>
													</TableRow>
												) : (data?.topDestinations.length ?? 0) === 0 ? (
													<TableCellEmpty />
												) : (
													data?.topDestinations.map(dest => (
														<TableRow key={dest.siteId}>
															<TableCell size="large" className="font-medium">
																{dest.siteName}
															</TableCell>
															<TableCell size="small" align="right">
																<Badge variant="info-soft" size="sm">
																	{dest.count}
																</Badge>
															</TableCell>
														</TableRow>
													))
												)}
											</TableBody>
										</Table>
									</div>
								</div>
							</DetailsBoxWrapper>
						</div>
					</div>
				)}
			</DetailsWrapper>
		</>
	)
}
