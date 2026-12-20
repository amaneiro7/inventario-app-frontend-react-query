import { useMemo, useState } from 'react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { cn } from '@/shared/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge, type BadgeProps } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, compactFieldControlClass } from '@/shared/ui/Input/CompactField'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import {
	AUDIT_RULES,
	analyzeInventoryConsistency,
	downloadAuditCsv,
	filterAuditFindings,
	summarizeAuditFindings,
	type AuditRuleId,
	type AuditSeverity
} from '../model/auditRules'

const SAMPLE_SIZE_OPTIONS = [100, 250, 500] as const

const SEVERITY_BADGE_MAP: Record<
	AuditSeverity,
	{ label: string; variant: NonNullable<BadgeProps['variant']> }
> = {
	high: { label: 'Alta', variant: 'danger-soft' },
	medium: { label: 'Media', variant: 'warning-soft' },
	low: { label: 'Baja', variant: 'info-soft' }
}

export function InventoryAuditDashboard() {
	const { hasPermission } = usePermissionCheck()
	const canReadEmployees = hasPermission(PERMISSIONS.EMPLOYEES.READ_LIST)
	const canEditDevice = hasPermission(PERMISSIONS.DEVICES.READ)

	const [sampleSize, setSampleSize] = useState<number>(250)
	const [severity, setSeverity] = useState<AuditSeverity | 'all'>('all')
	const [ruleId, setRuleId] = useState<AuditRuleId | 'all'>('all')
	const [search, setSearch] = useState('')

	const {
		data: devicesResponse,
		isLoading: isLoadingDevices,
		isError: isErrorDevices,
		refetch: refetchDevices
	} = useGetAllDevicesInputSearch({
		pageNumber: 1,
		pageSize: sampleSize,
		orderBy: 'serial'
	})

	const { data: inactiveEmployeesResponse, refetch: refetchEmployees } = useGetAllEmployees(
		{
			isStillWorking: false,
			pageNumber: 1,
			pageSize: 200
		},
		{ enabled: canReadEmployees }
	)

	const devices = useMemo(() => devicesResponse?.data ?? [], [devicesResponse])
	const inactiveEmployees = useMemo(
		() => inactiveEmployeesResponse?.data ?? [],
		[inactiveEmployeesResponse]
	)

	const findings = useMemo(
		() => analyzeInventoryConsistency({ devices, inactiveEmployees }),
		[devices, inactiveEmployees]
	)
	const summary = useMemo(() => summarizeAuditFindings(findings), [findings])
	const filteredFindings = useMemo(
		() => filterAuditFindings(findings, { severity, ruleId, search }),
		[findings, severity, ruleId, search]
	)

	const totalCatalogDevices = devicesResponse?.info?.total ?? devices.length
	const hasActiveFilters = severity !== 'all' || ruleId !== 'all' || search.trim().length > 0

	const kpiCards = [
		{
			label: 'Muestra analizada',
			value: `${devices.length} / ${totalCatalogDevices}`,
			tone: 'text-foreground'
		},
		{ label: 'Total hallazgos', value: summary.total, tone: 'text-foreground' },
		{ label: 'Severidad alta', value: summary.high, tone: 'text-status-danger' },
		{ label: 'Severidad media', value: summary.medium, tone: 'text-amber-700 dark:text-amber-300' },
		{ label: 'Severidad baja', value: summary.low, tone: 'text-status-info' }
	]

	const handleRefresh = () => {
		void refetchDevices()
		if (canReadEmployees) {
			void refetchEmployees()
		}
	}

	const handleResetFilters = () => {
		setSeverity('all')
		setRuleId('all')
		setSearch('')
	}

	return (
		<div className="flex w-full flex-col gap-4">
			<section aria-label="Resumen de auditoría" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
				{kpiCards.map(card => (
					<div
						key={card.label}
						className="bg-card border-border/70 flex flex-col gap-1 rounded-xl border p-3.5 shadow-xs"
					>
						<span className="text-muted-foreground text-xs font-medium">
							{card.label}
						</span>
						<span className={cn('text-xl font-bold tracking-tight', card.tone)}>
							{card.value}
						</span>
					</div>
				))}
			</section>

			<DetailsBoxWrapper>
				<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Icon
								name="clipboardCheck"
								aria-hidden="true"
								className="text-azul dark:text-azul-300 h-5 w-5"
							/>
							<h2 className="text-foreground text-base font-semibold">
								Hallazgos de consistencia
							</h2>
							<Badge variant="neutral" size="sm">
								{filteredFindings.length} visibles
							</Badge>
						</div>
						<p className="text-muted-foreground text-xs">
							Cruce automático de estatus, asignaciones de empleados, relaciones padre-periférico e identificadores repetidos.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="medium"
							text="Actualizar análisis"
							onClick={handleRefresh}
							icon={<Icon name="activity" aria-hidden="true" className="h-4 w-4" />}
						/>
						<Button
							type="button"
							color="green"
							size="content"
							buttonSize="medium"
							text="Exportar CSV"
							disabled={filteredFindings.length === 0}
							onClick={() => downloadAuditCsv(filteredFindings)}
							icon={<Icon name="scrollText" aria-hidden="true" className="h-4 w-4" />}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<div className="flex flex-col gap-1 text-xs">
						<label htmlFor="audit-sample-size" className="text-foreground font-medium">
							Alcance de muestra
						</label>
						<select
							id="audit-sample-size"
							value={sampleSize}
							onChange={event => setSampleSize(Number(event.target.value))}
							className={compactFieldControlClass}
						>
							{SAMPLE_SIZE_OPTIONS.map(size => (
								<option key={size} value={size}>
									Primeros {size} dispositivos
								</option>
							))}
						</select>
					</div>

					<div className="flex flex-col gap-1 text-xs">
						<label htmlFor="audit-severity" className="text-foreground font-medium">
							Severidad
						</label>
						<select
							id="audit-severity"
							value={severity}
							onChange={event =>
								setSeverity(event.target.value as AuditSeverity | 'all')
							}
							className={compactFieldControlClass}
						>
							<option value="all">Todas ({summary.total})</option>
							<option value="high">Alta ({summary.high})</option>
							<option value="medium">Media ({summary.medium})</option>
							<option value="low">Baja ({summary.low})</option>
						</select>
					</div>

					<div className="flex flex-col gap-1 text-xs">
						<label htmlFor="audit-rule" className="text-foreground font-medium">
							Regla de verificación
						</label>
						<select
							id="audit-rule"
							value={ruleId}
							onChange={event => setRuleId(event.target.value as AuditRuleId | 'all')}
							className={compactFieldControlClass}
						>
							<option value="all">Todas las reglas ({summary.total})</option>
							{AUDIT_RULES.map(rule => (
								<option key={rule.id} value={rule.id}>
									{rule.label} ({summary.byRule[rule.id] ?? 0})
								</option>
							))}
						</select>
					</div>

					<CompactInput
						id="audit-search"
						type="search"
						label="Buscar hallazgo"
						placeholder="Serial, equipo, empleado o sede..."
						value={search}
						onChange={setSearch}
					/>
				</div>

				{hasActiveFilters && (
					<div className="flex justify-end">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Limpiar filtros"
							onClick={handleResetFilters}
						/>
					</div>
				)}
			</DetailsBoxWrapper>

			{isErrorDevices && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">No se pudo ejecutar la auditoría</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>Ocurrió un error al consultar los dispositivos para auditar.</span>
						<Button
							type="button"
							color="blancoRed"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={handleRefresh}
						/>
					</AlertDescription>
				</Alert>
			)}

			{!isLoadingDevices && !isErrorDevices && findings.length === 0 ? (
				<Alert variant="success">
					<Icon name="checkCircle2" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">Sin inconsistencias detectadas</AlertTitle>
					<AlertDescription>
						Los {devices.length} dispositivos evaluados cumplen con todas las reglas de
						consistencia configuradas.
					</AlertDescription>
				</Alert>
			) : (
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
									<TableHead size="medium" className="text-right">
										Acciones
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoadingDevices ? (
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
								) : filteredFindings.length === 0 ? (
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
									filteredFindings.map(finding => {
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
													className="whitespace-normal py-1.5"
												>
													<div className="font-medium">
														{finding.deviceLabel}
													</div>
													<div className="text-muted-foreground font-mono text-[11px]">
														{finding.serial} · {finding.statusName}
													</div>
												</TableCell>
												<TableCell
													size="xxLarge"
													className="whitespace-normal py-1.5"
												>
													{finding.description}
												</TableCell>
												<TableCell
													size="medium"
													className="whitespace-normal py-1.5"
												>
													<div className="text-[11px]">
														{finding.employeeName ?? 'Sin empleado'}
													</div>
													<div className="text-muted-foreground text-[11px]">
														{finding.locationName ?? 'Sin ubicación'}
													</div>
												</TableCell>
												<TableCell size="medium" align="right" className="pe-2">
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
			)}
		</div>
	)
}
