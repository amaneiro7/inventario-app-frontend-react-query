import {
	formatIsoDate,
	SOFTWARE_LICENSE_BADGE_VARIANT,
	SOFTWARE_LICENSE_STATUS_LABELS,
	type SoftwareLicenseStatus
} from '@/entities/software/domain/software.types'
import { useSoftwareDashboard } from '@/entities/software/infra/useSoftwareQueries'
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
 * Panel de resumen estadístico de software, licencias, puestos y vencimientos.
 */
export function SoftwareDashboardPanel() {
	const { data, isLoading, isError, refetch } = useSoftwareDashboard(true)

	if (isError) {
		return (
			<Alert variant="destructive">
				<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h3">No se pudo cargar el resumen de software</AlertTitle>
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
					title="Puestos disponibles"
					value={totals?.availableSeats ?? 0}
					desc={`${totals?.usedSeats ?? 0} usados de ${totals?.totalSeats ?? 0} totales`}
					loading={isLoading}
					icon={
						<Icon
							name="laptopMinimalCheck"
							aria-hidden="true"
							className="text-azul dark:text-azul-300 h-4 w-4"
						/>
					}
				/>
				<BasicStatCard
					title="Licencias activas"
					value={totals?.activeLicenses ?? 0}
					desc={`${totals?.totalLicenses ?? 0} registradas (${totals?.activeSoftware ?? 0} apps activas)`}
					loading={isLoading}
					icon={
						<Icon
							name="keyRound"
							aria-hidden="true"
							className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
						/>
					}
				/>
				<BasicStatCard
					title="Por vencer (30 días)"
					value={totals?.expiringSoon30Days ?? 0}
					desc="Contratos próximos a renovación"
					loading={isLoading}
					icon={
						<Icon
							name="alertTriangle"
							aria-hidden="true"
							className="h-4 w-4 text-amber-600 dark:text-amber-400"
						/>
					}
				/>
				<BasicStatCard
					title="Licencias vencidas"
					value={totals?.expiredLicenses ?? 0}
					desc={`${totals?.activeAssignments ?? 0} asignaciones activas`}
					loading={isLoading}
					icon={
						<Icon
							name="alertCircle"
							aria-hidden="true"
							className="text-rojo h-4 w-4 dark:text-red-400"
						/>
					}
				/>
			</div>

			<DetailsBoxWrapper>
				<div className="space-y-3">
					<h3 className="text-foreground text-sm font-semibold">
						Distribución de licencias por estatus
					</h3>
					{isLoading ? (
						<div className="bg-muted h-8 w-full animate-pulse rounded-lg" />
					) : (data?.licensesByStatus.length ?? 0) === 0 ? (
						<p className="text-muted-foreground text-xs">
							No hay licencias registradas para mostrar distribución.
						</p>
					) : (
						<div className="flex flex-wrap gap-2">
							{data?.licensesByStatus.map(item => (
								<Badge
									key={item.status}
									variant={
										SOFTWARE_LICENSE_BADGE_VARIANT[
											item.status as SoftwareLicenseStatus
										] ?? 'neutral'
									}
									size="md"
								>
									{SOFTWARE_LICENSE_STATUS_LABELS[
										item.status as SoftwareLicenseStatus
									] ?? item.status}
									: {item.count}
								</Badge>
							))}
						</div>
					)}
				</div>
			</DetailsBoxWrapper>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<DetailsBoxWrapper>
					<div className="space-y-3">
						<div className="flex items-center justify-between gap-2">
							<h3 className="text-foreground text-sm font-semibold">
								Licencias próximas a vencer
							</h3>
							<Badge variant="warning-soft" size="sm">
								{data?.expiringLicenses.length ?? 0}
							</Badge>
						</div>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead size="large">Software / Contrato</TableHead>
										<TableHead size="small">Vencimiento</TableHead>
										<TableHead size="small" className="text-right">
											Uso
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
									) : (data?.expiringLicenses.length ?? 0) === 0 ? (
										<TableCellEmpty />
									) : (
										data?.expiringLicenses.map(lic => (
											<TableRow key={lic.id}>
												<TableCell size="large" className="whitespace-normal">
													<div className="font-medium">
														{lic.softwareName}
													</div>
													<div className="text-muted-foreground font-mono text-xs">
														{lic.contractCode || 'Sin código'}
													</div>
												</TableCell>
												<TableCell size="small">
													{formatIsoDate(lic.expirationDate)}
												</TableCell>
												<TableCell size="small" align="right">
													{lic.totalSeats !== null
														? `${lic.usedSeats} / ${lic.totalSeats}`
														: `${lic.usedSeats} / Ilim.`}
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
						<div className="flex items-center justify-between gap-2">
							<h3 className="text-foreground text-sm font-semibold">
								Software con más asignaciones
							</h3>
							<Badge variant="neutral" size="sm">
								Top {data?.topAssignedSoftware.length ?? 0}
							</Badge>
						</div>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead size="large">Software</TableHead>
										<TableHead size="medium">Fabricante</TableHead>
										<TableHead size="small" className="text-right">
											Asignaciones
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
									) : (data?.topAssignedSoftware.length ?? 0) === 0 ? (
										<TableCellEmpty />
									) : (
										data?.topAssignedSoftware.map(item => (
											<TableRow key={item.softwareId}>
												<TableCell size="large" className="font-medium">
													{item.softwareName}
												</TableCell>
												<TableCell size="medium">{item.publisher}</TableCell>
												<TableCell size="small" align="right">
													<Badge variant="info-soft" size="sm">
														{item.activeAssignments}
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
			</div>
		</div>
	)
}
