import { useMemo, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { deviceUrl } from '@/entities/devices/devices/domain/entity/baseUrl'
import { useGetAllDeviceMonitorings } from '@/entities/devices/deviceMonitoring/infra/hook/useGetAllDeviceMonitoring'
import { useGetAllLocationMonitorings } from '@/entities/locations/locationMonitoring/infra/hook/useGetAllLocationMonitoring'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { fetching } from '@/shared/api/api'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'
import {
	formatDurationSeconds,
	useGlobalUptimeDashboard,
	type UptimeDashboardScope
} from './useGlobalUptimeDashboard'

interface GlobalUptimeDashboardProps {
	scope: UptimeDashboardScope
}

interface TargetMeta {
	label: string
	detailId: string
}

type RangeDays = '7' | '30' | '90'

function buildDateRange(days: RangeDays): { from: string; to: string } {
	const to = new Date()
	const from = new Date(to.getTime() - Number(days) * 86_400_000)
	return {
		from: from.toISOString(),
		to: to.toISOString()
	}
}

export function GlobalUptimeDashboard({ scope }: GlobalUptimeDashboardProps) {
	const [rangeDays, setRangeDays] = useState<RangeDays>('30')
	const dateRange = useMemo(() => buildDateRange(rangeDays), [rangeDays])
	const dashboardQuery = useGlobalUptimeDashboard({
		scope,
		from: dateRange.from,
		to: dateRange.to
	})

	const targetIds = useMemo(() => {
		const ids = new Set<string>()
		for (const item of dashboardQuery.data?.activeOutages ?? []) {
			if (!item.targetLabel && !item.targetName && !item.name) ids.add(item.targetId)
		}
		for (const item of dashboardQuery.data?.topTargetsWithMostOutages ?? []) {
			if (!item.targetLabel && !item.targetName && !item.name) ids.add(item.targetId)
		}
		return Array.from(ids)
	}, [dashboardQuery.data])

	return scope === 'devices' ? (
		<DeviceGlobalUptimeView
			rangeDays={rangeDays}
			onRangeChange={setRangeDays}
			dashboardQuery={dashboardQuery}
			targetIds={targetIds}
		/>
	) : (
		<LocationGlobalUptimeView
			rangeDays={rangeDays}
			onRangeChange={setRangeDays}
			dashboardQuery={dashboardQuery}
		/>
	)
}

interface UptimeViewBaseProps {
	rangeDays: RangeDays
	onRangeChange: (value: RangeDays) => void
	dashboardQuery: ReturnType<typeof useGlobalUptimeDashboard>
}

function DeviceGlobalUptimeView({
	rangeDays,
	onRangeChange,
	dashboardQuery,
	targetIds
}: UptimeViewBaseProps & { targetIds: string[] }) {
	const { deviceMonitorings } = useGetAllDeviceMonitorings({ pageSize: 100 })

	const monitoringMetaById = useMemo(() => {
		const map = new Map<string, TargetMeta>()
		for (const item of deviceMonitorings?.data ?? []) {
			const label =
				item.computerName ||
				[item.ipAddress, item.location?.name].filter(Boolean).join(' · ') ||
				item.deviceId
			const meta: TargetMeta = { label, detailId: item.deviceId }
			map.set(item.id, meta)
			if (item.deviceId) {
				map.set(item.deviceId, meta)
			}
		}
		return map
	}, [deviceMonitorings])

	const missingTargetIds = useMemo(
		() => targetIds.filter(id => !monitoringMetaById.has(id)),
		[targetIds, monitoringMetaById]
	)

	const deviceQueries = useQueries({
		queries: missingTargetIds.map(id => ({
			queryKey: ['uptime-device-target', id],
			queryFn: () => fetching<DeviceDto>({ url: `${deviceUrl}/${id}`, method: 'GET' }),
			staleTime: 5 * 60 * 1000,
			retry: false
		}))
	})

	const targetMetaById = useMemo(() => {
		const map = new Map(monitoringMetaById)
		missingTargetIds.forEach((id, index) => {
			const device = deviceQueries[index]?.data
			if (!device) return
			const hostname = device.computer?.computerName?.trim()
			const ip = device.computer?.ipAddress?.trim()
			const label =
				hostname ||
				[device.serial, ip].filter(Boolean).join(' · ') ||
				device.id
			map.set(id, { label, detailId: device.id })
		})
		return map
	}, [monitoringMetaById, missingTargetIds, deviceQueries])

	return (
		<GlobalUptimeDashboardContent
			scope="devices"
			rangeDays={rangeDays}
			onRangeChange={onRangeChange}
			dashboardQuery={dashboardQuery}
			targetMetaById={targetMetaById}
		/>
	)
}

function LocationGlobalUptimeView({
	rangeDays,
	onRangeChange,
	dashboardQuery
}: UptimeViewBaseProps) {
	const { locationMonitorings } = useGetAllLocationMonitorings({ pageSize: 100 })

	const targetMetaById = useMemo(() => {
		const map = new Map<string, TargetMeta>()
		for (const item of locationMonitorings?.data ?? []) {
			const label = [item.name, item.subnet].filter(Boolean).join(' · ') || item.locationId
			const meta: TargetMeta = { label, detailId: item.locationId }
			map.set(item.id, meta)
			if (item.locationId) {
				map.set(item.locationId, meta)
			}
		}
		return map
	}, [locationMonitorings])

	return (
		<GlobalUptimeDashboardContent
			scope="locations"
			rangeDays={rangeDays}
			onRangeChange={onRangeChange}
			dashboardQuery={dashboardQuery}
			targetMetaById={targetMetaById}
		/>
	)
}

/**
 * Dashboard global de disponibilidad (Uptime, MTTR, caídas activas y top incidencias).
 */
function GlobalUptimeDashboardContent({
	scope,
	rangeDays,
	onRangeChange,
	dashboardQuery,
	targetMetaById
}: UptimeViewBaseProps & {
	scope: UptimeDashboardScope
	targetMetaById: Map<string, TargetMeta>
}) {
	const { data, isLoading, isError, refetch } = dashboardQuery

	const targetDetailPrefix = scope === 'devices' ? '/device' : '/location'
	const scopeLabel = scope === 'devices' ? 'dispositivos' : 'ubicaciones'

	if (isError) {
		return (
			<Alert variant="destructive">
				<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h3">
					No se pudo cargar el dashboard global de uptime ({scopeLabel})
				</AlertTitle>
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
		)
	}

	return (
		<div className="mt-4 space-y-4">
			<DetailsBoxWrapper>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="space-y-0.5">
						<h3 className="text-foreground text-sm font-semibold">
							Disponibilidad global de {scopeLabel}
						</h3>
						<p className="text-muted-foreground text-xs">
							{data
								? `Período: ${formatIsoDate(data.from)} al ${formatIsoDate(data.to)}`
								: 'Calculando métricas históricas de conectividad...'}
						</p>
					</div>
					<div className="w-full sm:w-52">
						<FloatingSelect
							id={`uptime-range-${scope}`}
							label="Ventana de análisis"
							value={rangeDays}
							onChange={event => onRangeChange(event.target.value as RangeDays)}
						>
							<option value="7">Últimos 7 días</option>
							<option value="30">Últimos 30 días</option>
							<option value="90">Últimos 90 días</option>
						</FloatingSelect>
					</div>
				</div>
			</DetailsBoxWrapper>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<BasicStatCard
					title="Uptime global"
					value={`${(data?.globalUptimePercentage ?? 0).toFixed(2)}%`}
					desc={`Monitoreado: ${formatDurationSeconds(data?.totalMonitoredSeconds ?? 0)}`}
					loading={isLoading}
					icon={
						<Icon
							name="wifi"
							aria-hidden="true"
							className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
						/>
					}
				/>
				<BasicStatCard
					title="Caídas registradas"
					value={data?.totalOutages ?? 0}
					desc={`Offline total: ${formatDurationSeconds(data?.totalOfflineSeconds ?? 0)}`}
					loading={isLoading}
					icon={
						<Icon
							name="alertTriangle"
							aria-hidden="true"
							className="h-4 w-4 text-amber-600 dark:text-amber-400"
						/>
					}
				/>
				<BasicStatCard
					title="Fuera de línea ahora"
					value={data?.currentlyOfflineCount ?? 0}
					desc="Caídas activas en curso"
					loading={isLoading}
					icon={
						<Icon
							name="wifiOff"
							aria-hidden="true"
							className="text-rojo h-4 w-4 dark:text-red-400"
						/>
					}
				/>
				<BasicStatCard
					title="MTTR promedio"
					value={formatDurationSeconds(data?.avgOutageDurationSeconds ?? 0)}
					desc="Tiempo medio de recuperación"
					loading={isLoading}
					icon={
						<Icon
							name="activity"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4"
						/>
					}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
				<DetailsBoxWrapper>
					<div className="space-y-3">
						<div className="flex items-center justify-between gap-2">
							<h4 className="text-foreground text-sm font-semibold">Caídas activas</h4>
							<Badge variant="danger-soft" size="sm">
								{data?.activeOutages.length ?? 0}
							</Badge>
						</div>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead size="xLarge" className="min-w-[220px]">
											Objetivo
										</TableHead>
										<TableHead size="small">Inicio</TableHead>
										<TableHead size="small" className="text-right">
											Duración
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{isLoading ? (
										<TableRow>
											<TableCell size="auto" colSpan={3}>
												<div className="bg-muted h-4 w-full animate-pulse rounded" />
											</TableCell>
										</TableRow>
									) : (data?.activeOutages.length ?? 0) === 0 ? (
										<TableCellEmpty />
									) : (
										data?.activeOutages.map(outage => {
											const meta = targetMetaById.get(outage.targetId)
											const displayLabel =
												outage.targetLabel ??
												outage.targetName ??
												outage.name ??
												meta?.label ??
												outage.targetId
											const detailId = meta?.detailId ?? outage.targetId

											return (
												<TableRow key={outage.id}>
													<TableCell
														size="xLarge"
														className="min-w-[220px] whitespace-normal"
													>
														<Link
															to={`${targetDetailPrefix}/${detailId}`}
															title={outage.targetId}
															className="text-azul dark:text-azul-300 text-xs font-medium break-words hover:underline"
														>
															{displayLabel}
														</Link>
													</TableCell>
													<TableCell size="small" className="text-xs">
														{formatIsoDate(outage.startedAt)}
													</TableCell>
													<TableCell size="small" align="right">
														<Badge variant="danger-soft" size="sm">
															{formatDurationSeconds(
																outage.durationSeconds
															)}
														</Badge>
													</TableCell>
												</TableRow>
											)
										})
									)}
								</TableBody>
							</Table>
						</div>
					</div>
				</DetailsBoxWrapper>

				<DetailsBoxWrapper>
					<div className="space-y-3">
						<div className="flex items-center justify-between gap-2">
							<h4 className="text-foreground text-sm font-semibold">
								Objetivos con más caídas
							</h4>
							<Badge variant="neutral" size="sm">
								Top {data?.topTargetsWithMostOutages.length ?? 0}
							</Badge>
						</div>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead size="xLarge" className="min-w-[220px]">
											Objetivo
										</TableHead>
										<TableHead size="xSmall" className="text-right">
											Caídas
										</TableHead>
										<TableHead size="small" className="text-right">
											Uptime
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{isLoading ? (
										<TableRow>
											<TableCell size="auto" colSpan={3}>
												<div className="bg-muted h-4 w-full animate-pulse rounded" />
											</TableCell>
										</TableRow>
									) : (data?.topTargetsWithMostOutages.length ?? 0) === 0 ? (
										<TableCellEmpty />
									) : (
										data?.topTargetsWithMostOutages.map(target => {
											const meta = targetMetaById.get(target.targetId)
											const displayLabel =
												target.targetLabel ??
												target.targetName ??
												target.name ??
												meta?.label ??
												target.targetId
											const detailId = meta?.detailId ?? target.targetId

											return (
												<TableRow key={target.targetId}>
													<TableCell
														size="xLarge"
														className="min-w-[220px] whitespace-normal"
													>
														<Link
															to={`${targetDetailPrefix}/${detailId}`}
															title={target.targetId}
															className="text-azul dark:text-azul-300 text-xs font-medium break-words hover:underline"
														>
															{displayLabel}
														</Link>
													</TableCell>
													<TableCell size="xSmall" align="right">
														{target.outagesCount}
													</TableCell>
													<TableCell size="small" align="right">
														<Badge
															variant={
																target.uptimePercentage >= 99
																	? 'success-soft'
																	: target.uptimePercentage >= 95
																		? 'warning-soft'
																		: 'danger-soft'
															}
															size="sm"
														>
															{target.uptimePercentage.toFixed(2)}%
														</Badge>
													</TableCell>
												</TableRow>
											)
										})
									)}
								</TableBody>
							</Table>
						</div>
					</div>
				</DetailsBoxWrapper>
			</div>
		</div>
	)
}
