import { useQuery } from '@tanstack/react-query'
import { fetching } from '@/shared/api/api'

export type UptimeDashboardScope = 'devices' | 'locations'

export interface GlobalUptimeDashboardDto {
	from: string
	to: string
	globalUptimePercentage: number
	totalOnlineSeconds: number
	totalOfflineSeconds: number
	totalMonitoredSeconds: number
	totalOutages: number
	currentlyOfflineCount: number
	avgOutageDurationSeconds: number
	topTargetsWithMostOutages: Array<{
		targetId: string
		targetLabel?: string
		targetName?: string
		name?: string
		outagesCount: number
		totalOfflineSeconds: number
		totalMonitoredSeconds: number
		uptimePercentage: number
	}>
	activeOutages: Array<{
		id: string
		targetId: string
		targetLabel?: string
		targetName?: string
		name?: string
		startedAt: string
		durationSeconds: number
	}>
}

interface UseGlobalUptimeDashboardParams {
	scope: UptimeDashboardScope
	from?: string
	to?: string
	enabled?: boolean
}

export function formatDurationSeconds(totalSeconds: number): string {
	if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0s'
	const rounded = Math.round(totalSeconds)
	const days = Math.floor(rounded / 86400)
	const hours = Math.floor((rounded % 86400) / 3600)
	const minutes = Math.floor((rounded % 3600) / 60)
	const seconds = rounded % 60

	if (days > 0) return `${days}d ${hours}h`
	if (hours > 0) return `${hours}h ${minutes}m`
	if (minutes > 0) return `${minutes}m ${seconds}s`
	return `${seconds}s`
}

async function fetchGlobalUptimeDashboard(
	scope: UptimeDashboardScope,
	from?: string,
	to?: string
): Promise<GlobalUptimeDashboardDto> {
	const searchParams = new URLSearchParams()
	if (from) searchParams.set('from', from)
	if (to) searchParams.set('to', to)
	const qs = searchParams.toString()
	const url = `${scope}/uptime/dashboard${qs ? `?${qs}` : ''}`

	return await fetching<GlobalUptimeDashboardDto>({
		method: 'GET',
		url
	})
}

export function useGlobalUptimeDashboard({
	scope,
	from,
	to,
	enabled = true
}: UseGlobalUptimeDashboardParams) {
	return useQuery({
		queryKey: ['uptime-dashboard', scope, from ?? null, to ?? null],
		queryFn: () => fetchGlobalUptimeDashboard(scope, from, to),
		enabled
	})
}
