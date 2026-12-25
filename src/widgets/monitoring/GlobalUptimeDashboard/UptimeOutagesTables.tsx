import { Link } from 'react-router-dom'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { Badge } from '@/shared/ui/Badge'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'
import {
	formatDurationSeconds,
	type GlobalUptimeDashboardDto,
	type UptimeDashboardScope
} from './useGlobalUptimeDashboard'
import { resolveUptimeTargetDisplay, type TargetMeta } from './useUptimeTargetMeta'

interface UptimeOutagesTablesProps {
	scope: UptimeDashboardScope
	data?: GlobalUptimeDashboardDto
	isLoading: boolean
	targetMetaById: Map<string, TargetMeta>
}

export function UptimeOutagesTables({
	scope,
	data,
	isLoading,
	targetMetaById
}: UptimeOutagesTablesProps) {
	const targetDetailPrefix = scope === 'devices' ? '/device' : '/location'

	return (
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
										const { displayLabel, detailId } =
											resolveUptimeTargetDisplay(outage, targetMetaById)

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
										const { displayLabel, detailId } =
											resolveUptimeTargetDisplay(target, targetMetaById)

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
	)
}
