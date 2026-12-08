import type { BadgeProps } from '@/shared/ui/Badge'
import type { UptimeCloseReason } from '@/entities/shared/domain/dto/MonitoringUptime.dto'

export const UPTIME_CLOSE_REASON_LABELS: Record<UptimeCloseReason, string> = {
	status_change: 'Recuperado',
	stale_recovery: 'Recuperación tras reinicio',
	worker_shutdown: 'Detención del monitor',
	schedule_end: 'Fin de horario'
}
export function formatDurationSeconds(totalSeconds: number): string {
	if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0s'
	const seconds = Math.floor(totalSeconds)
	const days = Math.floor(seconds / 86400)
	const hours = Math.floor((seconds % 86400) / 3600)
	const minutes = Math.floor((seconds % 3600) / 60)
	const secs = seconds % 60
	const parts: string[] = []
	if (days > 0) parts.push(`${days}d`)
	if (hours > 0) parts.push(`${hours}h`)
	if (minutes > 0) parts.push(`${minutes}m`)
	if (secs > 0 && parts.length < 2) parts.push(`${secs}s`)
	return parts.join(' ') || '0s'
}
export function formatDateTime(isoDate: string): string {
	return new Intl.DateTimeFormat('es-VE', {
		dateStyle: 'short',
		timeStyle: 'short'
	}).format(new Date(isoDate))
}
export function getUptimeHealthConfig(percentage: number): {
	textClass: string
	indicatorClass: string
	badgeVariant: BadgeProps['variant']
	label: string
} {
	if (percentage >= 99) {
		return {
			textClass: 'text-verde-600',
			indicatorClass: 'bg-verde',
			badgeVariant: 'verde',
			label: 'Óptimo'
		}
	}
	if (percentage >= 95) {
		return {
			textClass: 'text-amarillo-600',
			indicatorClass: 'bg-amarillo',
			badgeVariant: 'amarillo',
			label: 'Degradado'
		}
	}
	return {
		textClass: 'text-rojo-600',
		indicatorClass: 'bg-rojo',
		badgeVariant: 'rojo',
		label: 'Crítico'
	}
}
