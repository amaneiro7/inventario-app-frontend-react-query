import { memo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/Card'
import { useGetAllHistorys } from '@/entities/history/infra/hook/useGetAllHistory'
import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import Typography from '@/shared/ui/Typography'
import { getHistoryActionClassName } from '@/entities/history/infra/ui/getHistoryActionClassName'
import { getHistoryActionText } from '@/entities/history/infra/ui/getHistoryActionText'
import {
	resolveHistoryEntitySummary,
	resolveHistoryUserName
} from '@/entities/history/lib/historyEntityHelpers'
import { GetDeviceIcon } from '@/entities/category/infra/ui/GetDeviceIcon'
import { Badge } from '@/shared/ui/Badge'

export const RecentActivities = memo(() => {
	const { data: histories, isLoading } = useGetAllHistorys({ pageSize: 5 })
	if (!histories || isLoading) {
		return <div className="animate-pulse-medium bg-muted min-h-140 w-full rounded-xl" />
	}
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle>Actividades recientes</CardTitle>
				<CardDescription>Últimas actualizaciones en el sistema</CardDescription>
			</CardHeader>
			<CardContent className="p-0">
				<ul className="divide-border divide-y">
					{histories.data.map(history => {
						const action = getHistoryActionText(history.action)
						const summary = resolveHistoryEntitySummary(history)
						const author = resolveHistoryUserName(history)
						const headline = history.device
							? [
									history.device.category?.name,
									history.device.brand?.name,
									history.device.model?.name
								]
									.filter(Boolean)
									.join(' ') +
								(history.device.serial ? ` - Serial: ${history.device.serial}` : '')
							: `${summary.typeLabel}: ${summary.targetLabel}`

						return (
							<li
								key={history.id}
								className="px-6 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
							>
								<div className="flex items-start gap-4">
									<div
										className={`rounded-full p-2 ${getHistoryActionClassName(history.action)}`}
									>
										<GetDeviceIcon
											categoryId={history.device?.categoryId}
											width={20}
											height={20}
										/>
									</div>
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<Badge variant="neutral" size="sm">
												{summary.typeLabel}
											</Badge>
											<p className="text-sm font-medium text-slate-900 dark:text-slate-100">
												{headline}
											</p>
										</div>
										<p className="truncate text-sm text-slate-500 dark:text-slate-400">
											{`${action} por ${author}`}
										</p>
									</div>
									<Typography variant="span" option="tiny" color="gris">
										{getRelativeTime(history.updatedAt || history.createdAt)}
									</Typography>
								</div>
							</li>
						)
					})}
				</ul>
			</CardContent>
		</Card>
	)
})
