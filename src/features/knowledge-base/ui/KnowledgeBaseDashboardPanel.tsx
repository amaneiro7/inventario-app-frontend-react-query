import {
	KNOWN_ERROR_SEVERITY_BADGE_VARIANT,
	KNOWN_ERROR_SEVERITY_LABELS,
	KNOWN_ERROR_STATUS_BADGE_VARIANT,
	KNOWN_ERROR_STATUS_LABELS,
	MANUAL_FORMAT_LABELS,
	MANUAL_STATUS_BADGE_VARIANT,
	MANUAL_STATUS_LABELS,
	MANUAL_TYPE_LABELS,
	type KnownErrorSeverity,
	type KnownErrorStatus,
	type ManualFormat,
	type ManualStatus,
	type ManualType
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import { useKnowledgeBaseDashboard } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'

/**
 * Panel de resumen estadístico de manuales técnicos y errores conocidos.
 */
export function KnowledgeBaseDashboardPanel() {
	const { data, isLoading, isError, refetch } = useKnowledgeBaseDashboard(true)

	if (isError) {
		return (
			<Alert variant="destructive">
				<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h3">No se pudo cargar el resumen de Base de Conocimiento</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
					<span>Verifica tu conexión e intenta nuevamente.</span>
					<Button
						type="button"
						color="red"
						size="content"
						buttonSize="small"
						text="Reintentar"
						onClick={() => void refetch()}
					/>
				</AlertDescription>
			</Alert>
		)
	}

	const totals = data?.totals

	return (
		<div className="space-y-4">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<BasicStatCard
					title="Manuales publicados"
					value={totals?.publishedManuals ?? 0}
					desc={`${totals?.totalManuals ?? 0} totales (${totals?.draftManuals ?? 0} borradores)`}
					loading={isLoading}
					icon={
						<Icon
							name="bookOpen"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4"
						/>
					}
				/>
				<BasicStatCard
					title="Manuales archivados"
					value={totals?.archivedManuals ?? 0}
					desc="Histórico fuera de vigencia"
					loading={isLoading}
					icon={
						<Icon
							name="layers"
							aria-hidden="true"
							className="text-muted-foreground h-4 w-4"
						/>
					}
				/>
				<BasicStatCard
					title="Errores verificados"
					value={totals?.verifiedKnownErrors ?? 0}
					desc={`${totals?.totalKnownErrors ?? 0} registrados (${totals?.unverifiedKnownErrors ?? 0} sin verificar)`}
					loading={isLoading}
					icon={
						<Icon
							name="shieldCheck"
							aria-hidden="true"
							className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
						/>
					}
				/>
				<BasicStatCard
					title="Ocurrencias acumuladas"
					value={totals?.totalOccurrences ?? 0}
					desc="Incidencias reportadas en fallas"
					loading={isLoading}
					icon={
						<Icon
							name="alertTriangle"
							aria-hidden="true"
							className="h-4 w-4 text-amber-600 dark:text-amber-400"
						/>
					}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<DetailsBoxWrapper>
					<div className="space-y-3">
						<h3 className="text-foreground text-sm font-semibold">
							Manuales por estatus y formato
						</h3>
						{isLoading ? (
							<div className="bg-muted h-12 w-full animate-pulse rounded-lg" />
						) : (
							<div className="space-y-2">
								<div className="flex flex-wrap gap-2">
									{data?.manualsByStatus.map(item => (
										<Badge
											key={`status-${item.key}`}
											variant={
												MANUAL_STATUS_BADGE_VARIANT[
													item.key as ManualStatus
												] ?? 'neutral'
											}
											size="sm"
										>
											{MANUAL_STATUS_LABELS[item.key as ManualStatus] ??
												item.key}
											: {item.count}
										</Badge>
									))}
								</div>
								<div className="flex flex-wrap gap-2">
									{data?.manualsByFormat.map(item => (
										<Badge key={`fmt-${item.key}`} variant="outline" size="sm">
											{MANUAL_FORMAT_LABELS[item.key as ManualFormat] ??
												item.key}
											: {item.count}
										</Badge>
									))}
								</div>
							</div>
						)}
					</div>
				</DetailsBoxWrapper>

				<DetailsBoxWrapper>
					<div className="space-y-3">
						<h3 className="text-foreground text-sm font-semibold">
							Errores conocidos por severidad y estatus
						</h3>
						{isLoading ? (
							<div className="bg-muted h-12 w-full animate-pulse rounded-lg" />
						) : (
							<div className="space-y-2">
								<div className="flex flex-wrap gap-2">
									{data?.knownErrorsBySeverity.map(item => (
										<Badge
											key={`sev-${item.key}`}
											variant={
												KNOWN_ERROR_SEVERITY_BADGE_VARIANT[
													item.key as KnownErrorSeverity
												] ?? 'neutral'
											}
											size="sm"
										>
											{KNOWN_ERROR_SEVERITY_LABELS[
												item.key as KnownErrorSeverity
											] ?? item.key}
											: {item.count}
										</Badge>
									))}
								</div>
								<div className="flex flex-wrap gap-2">
									{data?.knownErrorsByStatus.map(item => (
										<Badge
											key={`ke-status-${item.key}`}
											variant={
												KNOWN_ERROR_STATUS_BADGE_VARIANT[
													item.key as KnownErrorStatus
												] ?? 'neutral'
											}
											size="sm"
										>
											{KNOWN_ERROR_STATUS_LABELS[
												item.key as KnownErrorStatus
											] ?? item.key}
											: {item.count}
										</Badge>
									))}
								</div>
							</div>
						)}
					</div>
				</DetailsBoxWrapper>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<DetailsBoxWrapper>
					<div className="space-y-3">
						<h3 className="text-foreground text-sm font-semibold">
							Errores conocidos más recurrentes
						</h3>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead size="large">Código / Título</TableHead>
										<TableHead size="small">Severidad</TableHead>
										<TableHead size="small" className="text-right">
											Ocurrencias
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
									) : (data?.topRecurringKnownErrors.length ?? 0) === 0 ? (
										<TableCellEmpty />
									) : (
										data?.topRecurringKnownErrors.map(err => (
											<TableRow key={err.id}>
												<TableCell size="large" className="whitespace-normal">
													<div className="font-mono text-xs font-semibold">
														{err.code}
													</div>
													<div className="text-xs">{err.title}</div>
												</TableCell>
												<TableCell size="small">
													<Badge
														variant={
															KNOWN_ERROR_SEVERITY_BADGE_VARIANT[
																err.severity as KnownErrorSeverity
															] ?? 'neutral'
														}
														size="sm"
													>
														{KNOWN_ERROR_SEVERITY_LABELS[
															err.severity as KnownErrorSeverity
														] ?? err.severity}
													</Badge>
												</TableCell>
												<TableCell size="small" align="right">
													<Badge variant="info-soft" size="sm">
														{err.occurrenceCount}
													</Badge>
												</TableCell>
											</TableRow>
										))
									)}
								</TableBody>
							</Table>
						</div>
					</div>
				</DetailsBoxWrapper>

				<DetailsBoxWrapper>
					<div className="space-y-3">
						<h3 className="text-foreground text-sm font-semibold">
							Manuales publicados recientemente
						</h3>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead size="large">Título</TableHead>
										<TableHead size="small">Tipo / Formato</TableHead>
										<TableHead size="small">Publicado</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{isLoading ? (
										<TableRow>
											<TableCell size="auto" colSpan={3}>
												<div className="bg-muted h-4 w-full animate-pulse rounded" />
											</TableCell>
										</TableRow>
									) : (data?.recentPublishedManuals.length ?? 0) === 0 ? (
										<TableCellEmpty />
									) : (
										data?.recentPublishedManuals.map(manual => (
											<TableRow key={manual.id}>
												<TableCell size="large" className="font-medium">
													{manual.title}
												</TableCell>
												<TableCell size="small" className="text-xs">
													{MANUAL_TYPE_LABELS[
														manual.manualType as ManualType
													] ?? manual.manualType}{' '}
													·{' '}
													{MANUAL_FORMAT_LABELS[
														manual.format as ManualFormat
													] ?? manual.format}
												</TableCell>
												<TableCell size="small">
													{formatIsoDate(manual.publishedAt)}
												</TableCell>
											</TableRow>
										))
									)}
								</TableBody>
							</Table>
						</div>
					</div>
				</DetailsBoxWrapper>
			</div>
		</div>
	)
}
