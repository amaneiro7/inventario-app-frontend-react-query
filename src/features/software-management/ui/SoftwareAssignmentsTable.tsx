import { memo } from 'react'
import { Link } from 'react-router-dom'
import {
	formatIsoDate,
	SOFTWARE_ASSIGNMENT_BADGE_VARIANT,
	SOFTWARE_ASSIGNMENT_STATUS_LABELS,
	type SoftwareAssignmentDto
} from '@/entities/software/domain/software.types'
import { buildDetailPath } from '@/features/entity-detail/model/detailFormatters'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'

function resolveEmployeeLabel(assignment: SoftwareAssignmentDto): string | null {
	if (!assignment.employee) return assignment.employeeId ?? null
	const full = [assignment.employee.name, assignment.employee.lastName]
		.filter(Boolean)
		.join(' ')
		.trim()
	return full || assignment.employee.userName || assignment.employee.id
}

interface SoftwareAssignmentsTableProps {
	rows: SoftwareAssignmentDto[]
	softwareNameById: Map<string, string>
	canUnassign: boolean
	isLoading: boolean
	isError: boolean
	isRefreshing: boolean
	isStaleData: boolean
	onUnassign: (item: SoftwareAssignmentDto) => void
}

export const SoftwareAssignmentsTable = memo(
	({
		rows,
		softwareNameById,
		canUnassign,
		isLoading,
		isError,
		isRefreshing,
		isStaleData,
		onUnassign
	}: SoftwareAssignmentsTableProps) => (
		<TablePageWrapper>
			<TableScrollContainer
				isFetching={isRefreshing}
				isStaleData={isStaleData}
				className="border-border/70 bg-card rounded-xl border shadow-xs"
			>
				<Table className="w-full" isFetching={isStaleData}>
					<TableHeader>
						<TableRow>
							<TableHead size="large">Software / Licencia</TableHead>
							<TableHead size="large">Dispositivo</TableHead>
							<TableHead size="large">Empleado</TableHead>
							<TableHead size="small">Versión</TableHead>
							<TableHead size="small">Estado</TableHead>
							<TableHead size="medium">Fecha</TableHead>
							{canUnassign && (
								<TableHead size="small" stickyRight className="text-right">
									Acciones
								</TableHead>
							)}
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, index) => (
								<TableRow key={`asg-skeleton-${index}`}>
									<TableCell size="auto" colSpan={canUnassign ? 7 : 6}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : isError ? (
							<TableCellError />
						) : rows.length === 0 ? (
							<TableCellEmpty />
						) : (
							rows.map(item => {
								const swName =
									item.software?.name ??
									softwareNameById.get(item.softwareId) ??
									item.softwareId
								const empLabel = resolveEmployeeLabel(item)
								return (
									<TableRow key={item.id}>
										<TableCell
											size="large"
											className="py-1.5 whitespace-normal"
										>
											<div className="font-semibold">{swName}</div>
											<div className="text-muted-foreground text-xs">
												{item.softwareLicense?.contractCode
													? `Contrato: ${item.softwareLicense.contractCode}`
													: 'Sin licencia vinculada'}
											</div>
										</TableCell>
										<TableCell size="large">
											{item.deviceId ? (
												<Link
													to={buildDetailPath('device', item.deviceId)}
													className="text-azul dark:text-azul-300 font-medium hover:underline"
												>
													{item.device?.serial ||
														item.device?.activo ||
														item.deviceId}
												</Link>
											) : (
												<span className="text-muted-foreground">—</span>
											)}
										</TableCell>
										<TableCell size="large">
											{item.employeeId ? (
												<Link
													to={buildDetailPath(
														'employee',
														item.employeeId
													)}
													className="text-azul dark:text-azul-300 font-medium hover:underline"
												>
													{empLabel}
												</Link>
											) : (
												<span className="text-muted-foreground">—</span>
											)}
										</TableCell>
										<TableCell size="small" className="font-mono text-xs">
											{item.installedVersion || '—'}
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={
													SOFTWARE_ASSIGNMENT_BADGE_VARIANT[
														item.status
													] ?? 'neutral'
												}
												size="sm"
											>
												{SOFTWARE_ASSIGNMENT_STATUS_LABELS[item.status] ??
													item.status}
											</Badge>
										</TableCell>
										<TableCell size="medium" className="text-xs">
											{formatIsoDate(item.assignedAt ?? item.createdAt)}
										</TableCell>
										{canUnassign && (
											<TableCell
												size="small"
												align="right"
												stickyRight
												className="pe-2"
											>
												{item.status === 'INSTALLED' ? (
													<Button
														type="button"
														color="blancoRed"
														buttonSize="small"
														size="content"
														text="Desasignar"
														onClick={() => onUnassign(item)}
													/>
												) : (
													<span className="text-muted-foreground text-xs">
														Finalizada
													</span>
												)}
											</TableCell>
										)}
									</TableRow>
								)
							})
						)}
					</TableBody>
				</Table>
			</TableScrollContainer>
		</TablePageWrapper>
	)
)

SoftwareAssignmentsTable.displayName = 'SoftwareAssignmentsTable'
