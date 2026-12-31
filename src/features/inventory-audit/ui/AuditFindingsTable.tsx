import { memo } from 'react'
import { Badge, type BadgeProps } from '@/shared/ui/Badge'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import type { AuditFinding, AuditSeverity } from '../model/auditRules'

const SEVERITY_BADGE_MAP: Record<
	AuditSeverity,
	{ label: string; variant: NonNullable<BadgeProps['variant']> }
> = {
	high: { label: 'Alta', variant: 'danger-soft' },
	medium: { label: 'Media', variant: 'warning-soft' },
	low: { label: 'Baja', variant: 'info-soft' }
}

interface AuditFindingsTableProps {
	isLoading: boolean
	findings: AuditFinding[]
	canEditDevice: boolean
}

export const AuditFindingsTable = memo(
	({ isLoading, findings, canEditDevice }: AuditFindingsTableProps) => (
		<TablePageWrapper>
			<div className="border-border/70 bg-card w-full overflow-x-auto rounded-xl border shadow-xs">
				<Table className="w-full">
					<TableHeader>
						<TableRow>
							<TableHead size="small">Severidad</TableHead>
							<TableHead size="large">Regla</TableHead>
							<TableHead size="large">Dispositivo</TableHead>
							<TableHead size="xxLarge">Detalle</TableHead>
							<TableHead size="medium">Contexto</TableHead>
							<TableHead size="medium" stickyRight className="text-right">
								Acciones
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, rowIndex) => (
								<TableRow key={`audit-skeleton-${rowIndex}`}>
									{Array.from({ length: 6 }).map((__, colIndex) => (
										<TableCell
											key={`audit-skeleton-${rowIndex}-${colIndex}`}
											size="auto"
										>
											<div className="bg-muted h-3.5 w-3/4 animate-pulse rounded" />
										</TableCell>
									))}
								</TableRow>
							))
						) : findings.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={6}
									size="auto"
									className="text-muted-foreground h-20 text-center"
								>
									No hay hallazgos que coincidan con los filtros aplicados.
								</TableCell>
							</TableRow>
						) : (
							findings.map(finding => {
								const badge = SEVERITY_BADGE_MAP[finding.severity]
								return (
									<TableRow key={finding.id}>
										<TableCell size="small">
											<Badge variant={badge.variant} size="sm">
												{badge.label}
											</Badge>
										</TableCell>
										<TableCell
											size="large"
											className="font-medium whitespace-normal"
										>
											{finding.ruleLabel}
										</TableCell>
										<TableCell
											size="large"
											className="py-1.5 whitespace-normal"
										>
											<div className="font-medium">{finding.deviceLabel}</div>
											<div className="text-muted-foreground font-mono text-[11px]">
												{finding.serial} · {finding.statusName}
											</div>
										</TableCell>
										<TableCell
											size="xxLarge"
											className="py-1.5 whitespace-normal"
										>
											{finding.description}
										</TableCell>
										<TableCell
											size="medium"
											className="py-1.5 whitespace-normal"
										>
											<div className="text-[11px]">
												{finding.employeeName ?? 'Sin empleado'}
											</div>
											<div className="text-muted-foreground text-[11px]">
												{finding.locationName ?? 'Sin ubicación'}
											</div>
										</TableCell>
										<TableCell
											size="medium"
											align="right"
											stickyRight
											className="pe-2"
										>
											<div className="inline-flex items-center gap-1.5">
												<LinkAsButton
													to={finding.detailPath}
													aria-label={`Ver ficha de ${finding.deviceLabel}`}
													text="Ficha"
													color="gray"
													buttonSize="small"
												/>
												{canEditDevice && (
													<LinkAsButton
														to={finding.editPath}
														aria-label={`Corregir ${finding.deviceLabel}`}
														text="Corregir"
														color="blanco"
														buttonSize="small"
													/>
												)}
											</div>
										</TableCell>
									</TableRow>
								)
							})
						)}
					</TableBody>
				</Table>
			</div>
		</TablePageWrapper>
	)
)

AuditFindingsTable.displayName = 'AuditFindingsTable'
