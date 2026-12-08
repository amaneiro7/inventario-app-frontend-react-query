import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMonitoringUptime } from './monitoringUptime.service'
import type {
	UptimeRangePreset,
	UptimeTargetKind
} from '@/entities/shared/domain/dto/MonitoringUptime.dto'
const PRESET_DAYS: Record<UptimeRangePreset, number> = {
	'24h': 1,
	'7d': 7,
	'30d': 30,
	'90d': 90
}
interface UseGetMonitoringUptimeProps {
	kind: UptimeTargetKind
	targetId: string
	preset: UptimeRangePreset
	enabled?: boolean
}
export const useGetMonitoringUptime = ({
	kind,
	targetId,
	preset,
	enabled = true
}: UseGetMonitoringUptimeProps) => {
	const ONE_MINUTE_IN_MS = 60 * 1000
	// Memoriza el rango para estabilizar el queryKey mientras no cambie el preset
	const { from, to } = useMemo(() => {
		const now = new Date()
		const days = PRESET_DAYS[preset]
		const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
		return {
			from: start.toISOString(),
			to: now.toISOString()
		}
	}, [preset])
	return useQuery({
		queryKey: ['monitoring-uptime', kind, targetId, preset],
		queryFn: () => getMonitoringUptime({ kind, targetId, from, to }),
		enabled: Boolean(targetId) && enabled,
		staleTime: ONE_MINUTE_IN_MS,
		refetchOnWindowFocus: false
	})
}
