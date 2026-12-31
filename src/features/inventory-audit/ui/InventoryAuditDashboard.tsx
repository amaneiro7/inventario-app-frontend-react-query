import { cn } from '@/shared/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import {
	AUDIT_RULES,
	downloadAuditCsv,
	printAuditReport,
	type AuditRuleId,
	type AuditSeverity
} from '../model/auditRules'
import {
	SAMPLE_SIZE_OPTIONS,
	useInventoryAuditDashboard
} from '../model/useInventoryAuditDashboard'
import { AuditFindingsTable } from './AuditFindingsTable'

export function InventoryAuditDashboard() {
	const {
		canEditDevice,
		sampleSize,
		setSampleSize,
		severity,
		setSeverity,
		ruleId,
		setRuleId,
		search,
		setSearch,
		devicesCount,
		isLoadingDevices,
		isErrorDevices,
		findingsCount,
		summary,
		filteredFindings,
		hasActiveFilters,
		kpiCards,
		handleRefresh,
		handleResetFilters
	} = useInventoryAuditDashboard()

	return (
		<div className="flex w-full flex-col gap-4">
			<section
				data-tour="audit-kpis"
				aria-label="Resumen de auditoría"
				className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
			>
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

			<DetailsBoxWrapper data-tour="audit-findings">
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
							Cruce automático de estatus, asignaciones de empleados, relaciones
							padre-periférico e identificadores repetidos.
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
						<Button
							type="button"
							color="outline"
							size="content"
							buttonSize="medium"
							text="Imprimir / PDF"
							disabled={filteredFindings.length === 0}
							onClick={() => printAuditReport(filteredFindings, summary)}
							icon={<Icon name="printer" aria-hidden="true" className="h-4 w-4" />}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<FloatingSelect
						id="audit-sample-size"
						label="Alcance de muestra"
						value={sampleSize}
						onChange={event => setSampleSize(Number(event.target.value))}
					>
						{SAMPLE_SIZE_OPTIONS.map(size => (
							<option key={size} value={size}>
								Primeros {size} dispositivos
							</option>
						))}
					</FloatingSelect>

					<FloatingSelect
						id="audit-severity"
						label="Severidad"
						value={severity}
						onChange={event => setSeverity(event.target.value as AuditSeverity | 'all')}
					>
						<option value="all">Todas ({summary.total})</option>
						<option value="high">Alta ({summary.high})</option>
						<option value="medium">Media ({summary.medium})</option>
						<option value="low">Baja ({summary.low})</option>
					</FloatingSelect>

					<FloatingSelect
						id="audit-rule"
						label="Regla de verificación"
						value={ruleId}
						onChange={event => setRuleId(event.target.value as AuditRuleId | 'all')}
					>
						<option value="all">Todas las reglas ({summary.total})</option>
						{AUDIT_RULES.map(rule => (
							<option key={rule.id} value={rule.id}>
								{rule.label} ({summary.byRule[rule.id] ?? 0})
							</option>
						))}
					</FloatingSelect>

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

			{!isLoadingDevices && !isErrorDevices && findingsCount === 0 ? (
				<Alert variant="success">
					<Icon name="checkCircle2" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">Sin inconsistencias detectadas</AlertTitle>
					<AlertDescription>
						Los {devicesCount} dispositivos evaluados cumplen con todas las reglas de
						consistencia configuradas.
					</AlertDescription>
				</Alert>
			) : (
				<AuditFindingsTable
					isLoading={isLoadingDevices}
					findings={filteredFindings}
					canEditDevice={canEditDevice}
				/>
			)}
		</div>
	)
}
