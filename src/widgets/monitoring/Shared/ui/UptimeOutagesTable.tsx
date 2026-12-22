import { memo, useState } from 'react'
import { Badge } from '@/shared/ui/Badge'
import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import {
	formatDateTime,
	formatDurationSeconds,
	UPTIME_CLOSE_REASON_LABELS
} from '../Model/uptimeHelpers'
import type { UptimeIntervalDto } from '@/entities/shared/domain/dto/MonitoringUptime.dto'

interface UptimeOutagesTableProps {
	outages: UptimeIntervalDto[]
}

export const UptimeOutagesTable = memo(({ outages }: UptimeOutagesTableProps) => {
	const [nowMs] = useState(() => Date.now())

	if (outages.length === 0) {
		return (
			<p className="py-4 text-center text-sm text-gray-500 dark:text-slate-400">
				No se registraron caídas en el período seleccionado.
			</p>
		)
	}
	return (
		<div className="border-border max-h-64 overflow-y-auto rounded-md border">
			<table className="w-full text-left text-sm">
				<thead className="sticky top-0 bg-gray-50 text-xs text-gray-600 uppercase dark:bg-slate-800/90 dark:text-slate-300">
					<tr>
						<th className="px-3 py-2">Inicio</th>
						<th className="px-3 py-2">Fin</th>
						<th className="px-3 py-2">Duración</th>
						<th className="px-3 py-2">Motivo de cierre</th>
					</tr>
				</thead>
				<tbody className="divide-border divide-y">
					{outages.map(outage => {
						const currentDuration =
							outage.durationSeconds ??
							Math.max(
								0,
								Math.round((nowMs - new Date(outage.startedAt).getTime()) / 1000)
							)
						return (
							<tr
								key={outage.id}
								className="hover:bg-gray-50/70 dark:hover:bg-slate-800/50"
							>
								<td className="px-3 py-2 whitespace-nowrap">
									<div className="font-medium">
										{formatDateTime(outage.startedAt)}
									</div>
									<div className="text-xs text-gray-400 dark:text-slate-500">
										{getRelativeTime(outage.startedAt)}
									</div>
								</td>
								<td className="px-3 py-2 whitespace-nowrap">
									{outage.endedAt ? (
										formatDateTime(outage.endedAt)
									) : (
										<Badge variant="rojo">En curso</Badge>
									)}
								</td>
								<td className="px-3 py-2 font-mono text-xs whitespace-nowrap">
									{formatDurationSeconds(currentDuration)}
								</td>
								<td className="px-3 py-2 text-xs text-gray-600 dark:text-slate-300">
									{outage.closeReason
										? UPTIME_CLOSE_REASON_LABELS[outage.closeReason]
										: 'Activo'}
								</td>
							</tr>
						)
					})}
				</tbody>
			</table>
		</div>
	)
})
UptimeOutagesTable.displayName = 'UptimeOutagesTable'
