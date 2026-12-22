import { memo, useMemo } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/Tooltip'
import { formatDateTime, formatDurationSeconds } from '../Model/uptimeHelpers.ts'
import type { UptimeIntervalDto } from '@/entities/shared/domain/dto/MonitoringUptime.dto'

interface UptimeTimelineBarProps {
	from: string
	to: string
	outages: UptimeIntervalDto[]
	totalOnlineSeconds: number
	totalMonitoredSeconds: number
}
export const UptimeTimelineBar = memo(
	({ from, to, outages, totalOnlineSeconds, totalMonitoredSeconds }: UptimeTimelineBarProps) => {
		const { segments, onlineWidthPct } = useMemo(() => {
			const fromMs = new Date(from).getTime()
			const toMs = new Date(to).getTime()
			const totalRangeMs = toMs - fromMs
			if (totalRangeMs <= 0) {
				return { segments: [], onlineWidthPct: 0 }
			}

			const parsedSegments = outages
				.map(outage => {
					const rawStartMs = new Date(outage.startedAt).getTime()
					const rawEndMs = outage.endedAt ? new Date(outage.endedAt).getTime() : toMs

					const clampedStart = Math.max(rawStartMs, fromMs)
					const clampedEnd = Math.min(rawEndMs, toMs)

					if (clampedEnd <= clampedStart) return null

					const leftPct = ((clampedStart - fromMs) / totalRangeMs) * 100
					const rawWidthPct = ((clampedEnd - clampedStart) / totalRangeMs) * 100
					const widthPct = Math.min(100 - leftPct, Math.max(rawWidthPct, 0.5))

					const durationSec =
						outage.durationSeconds ??
						Math.max(0, Math.round((rawEndMs - rawStartMs) / 1000))
					return {
						id: outage.id,
						leftPct,
						widthPct,
						startedAt: outage.startedAt,
						endedAt: outage.endedAt,
						durationSec
					}
				})
				.filter((item): item is NonNullable<typeof item> => item !== null)

			// Proporción en línea respecto al rango [from, to] si el backend no manda intervalos online
			const computedOnlinePct =
				totalOnlineSeconds > 0
					? Math.min(
							100,
							Math.max(((totalOnlineSeconds * 1000) / totalRangeMs) * 100, 0.5)
						)
					: 0

			return {
				segments: parsedSegments,
				onlineWidthPct: computedOnlinePct
			}
		}, [from, to, outages, totalOnlineSeconds])
		return (
			<div className="space-y-1.5">
				<div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
					<span>{formatDateTime(from)}</span>
					<span>Línea de tiempo de disponibilidad</span>
					<span>{formatDateTime(to)}</span>
				</div>
				<TooltipProvider delayDuration={100}>
					<div className="relative h-6 w-full overflow-hidden rounded-md bg-gray-200 shadow-inner dark:bg-slate-800">
						{/* Segmento en línea (si hubo tiempo online en el período) */}
						{totalOnlineSeconds > 0 && onlineWidthPct > 0 && (
							<Tooltip>
								<TooltipTrigger asChild>
									<div
										className="bg-verde hover:bg-verde/85 absolute top-0 h-full cursor-pointer transition-opacity"
										style={{
											width: `${onlineWidthPct}%`
										}}
									/>
								</TooltipTrigger>
								<TooltipContent className="space-y-1 text-xs">
									<p className="font-semibold text-emerald-600">
										En línea ({formatDurationSeconds(totalOnlineSeconds)})
									</p>
									{totalMonitoredSeconds > 0 && (
										<p>
											Monitoreado:{' '}
											{formatDurationSeconds(totalMonitoredSeconds)}
										</p>
									)}
								</TooltipContent>
							</Tooltip>
						)}
						{/* Segmentos fuera de línea (caídas) */}
						{segments.map(seg => (
							<Tooltip key={seg.id}>
								<TooltipTrigger asChild>
									<div
										className="bg-rojo hover:bg-rojo/85 absolute top-0 h-full cursor-pointer transition-opacity"
										style={{
											left: `${seg.leftPct}%`,
											width: `${seg.widthPct}%`
										}}
									/>
								</TooltipTrigger>
								<TooltipContent className="space-y-1 text-xs">
									<p className="font-semibold text-red-600">
										Caída ({formatDurationSeconds(seg.durationSec)})
									</p>
									<p>Inicio: {formatDateTime(seg.startedAt)}</p>
									<p>
										Fin:{' '}
										{seg.endedAt ? formatDateTime(seg.endedAt) : 'En curso'}
									</p>
								</TooltipContent>
							</Tooltip>
						))}
					</div>
				</TooltipProvider>
				<div className="flex items-center gap-4 text-xs text-gray-500 dark:text-slate-400">
					<span className="flex items-center gap-1.5">
						<span className="bg-verde inline-block h-2.5 w-2.5 rounded-xs" /> En línea
					</span>
					<span className="flex items-center gap-1.5">
						<span className="bg-rojo inline-block h-2.5 w-2.5 rounded-xs" /> Fuera de
						línea
					</span>
				</div>
			</div>
		)
	}
)
UptimeTimelineBar.displayName = 'UptimeTimelineBar'
