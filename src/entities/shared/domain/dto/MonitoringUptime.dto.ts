export type UptimeCloseReason =
	'status_change' | 'schedule_end' | 'worker_shutdown' | 'stale_recovery'

export interface UptimeIntervalDto {
	id: string
	status: string
	startedAt: string
	endedAt: string | null
	durationSeconds: number | null
	closeReason: UptimeCloseReason | null
}
export interface UptimeSummaryDto {
	targetId: string
	from: string
	to: string
	uptimePercentage: number
	totalOnlineSeconds: number
	totalOfflineSeconds: number
	totalMonitoredSeconds: number
	outagesCount: number
	outages: UptimeIntervalDto[]
}
export type UptimeTargetKind = 'device' | 'location'
export type UptimeRangePreset = '24h' | '7d' | '30d' | '90d'
