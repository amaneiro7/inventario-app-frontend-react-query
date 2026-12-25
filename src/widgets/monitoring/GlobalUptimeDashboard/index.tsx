import { useMemo, useState } from 'react'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { UptimeKpiGrid } from './UptimeKpiGrid'
import { UptimeOutagesTables } from './UptimeOutagesTables'
import {
	useGlobalUptimeDashboard,
	type UptimeDashboardScope
} from './useGlobalUptimeDashboard'
import {
	type TargetMeta,
	useDeviceUptimeTargetMeta,
	useLocationUptimeTargetMeta
} from './useUptimeTargetMeta'

interface GlobalUptimeDashboardProps {
	scope: UptimeDashboardScope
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
	const targetMetaById = useDeviceUptimeTargetMeta(targetIds)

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
	const targetMetaById = useLocationUptimeTargetMeta()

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

			<UptimeKpiGrid data={data} isLoading={isLoading} />

			<UptimeOutagesTables
				scope={scope}
				data={data}
				isLoading={isLoading}
				targetMetaById={targetMetaById}
			/>
		</div>
	)
}
