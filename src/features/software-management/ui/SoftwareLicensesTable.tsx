import {
	formatIsoDate,
	resolveAvailableSeatsLabel,
	SOFTWARE_LICENSE_BADGE_VARIANT,
	SOFTWARE_LICENSE_STATUS_LABELS,
	type SoftwareLicenseDto
} from '@/entities/software/domain/software.types'
import { Badge } from '@/shared/ui/Badge'
import { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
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

function maskLicenseKey(key?: string | null): string {
	if (!key) return '—'
	if (key.length <= 6) return '••••••'
	return `••••-••••-${key.slice(-4)}`
}

interface SoftwareLicensesTableProps {
	rows: SoftwareLicenseDto[]
	softwareNameById: Map<string, string>
	revealedKeyIds: Record<string, boolean>
	isLoading: boolean
	isError: boolean
	isRefreshing: boolean
	isStaleData: boolean
	canUpdate: boolean
	canDelete: boolean
	onToggleKeyVisibility: (id: string) => void
	onEdit: (item: SoftwareLicenseDto) => void
	onDelete: (item: SoftwareLicenseDto) => void
}

export function SoftwareLicensesTable({
	rows,
	softwareNameById,
	revealedKeyIds,
	isLoading,
	isError,
	isRefreshing,
	isStaleData,
	canUpdate,
	canDelete,
	onToggleKeyVisibility,
	onEdit,
	onDelete
}: SoftwareLicensesTableProps) {
	const showActionsColumn = canUpdate || canDelete

	return (
		<TablePageWrapper>
			<TableScrollContainer
				isFetching={isRefreshing}
				isStaleData={isStaleData}
				className="border-border/70 bg-card rounded-xl border shadow-xs"
			>
				<Table className="w-full" isFetching={isStaleData}>
					<TableHeader>
						<TableRow>
							<TableHead size="large">Software</TableHead>
							<TableHead size="medium">Contrato</TableHead>
							<TableHead size="large">Clave de licencia</TableHead>
							<TableHead size="small">Puestos disp.</TableHead>
							<TableHead size="medium">Vigencia</TableHead>
							<TableHead size="small">Estado</TableHead>
							{showActionsColumn && (
								<TableHead size="small" stickyRight className="text-right">
									Acciones
								</TableHead>
							)}
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, index) => (
								<TableRow key={`lic-skeleton-${index}`}>
									<TableCell size="auto" colSpan={showActionsColumn ? 7 : 6}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : isError ? (
							<TableCellError />
						) : rows.length === 0 ? (
							<TableCellEmpty />
						) : (
							rows.map(lic => {
								const isRevealed = Boolean(revealedKeyIds[lic.id])
								const swName =
									lic.software?.name ??
									softwareNameById.get(lic.softwareId) ??
									lic.softwareId
								return (
									<TableRow key={lic.id}>
										<TableCell size="large" className="font-medium">
											{swName}
										</TableCell>
										<TableCell size="medium" className="font-mono text-xs">
											{lic.contractCode || '—'}
										</TableCell>
										<TableCell size="large">
											{lic.licenseKey ? (
												<div className="flex items-center gap-1.5 font-mono text-xs">
													<span>
														{isRevealed
															? lic.licenseKey
															: maskLicenseKey(lic.licenseKey)}
													</span>
													<IconButton
														label={
															isRevealed
																? `Ocultar clave de ${swName}`
																: `Mostrar clave de ${swName}`
														}
														size="sm"
														color="ghost"
														onClick={() =>
															onToggleKeyVisibility(lic.id)
														}
														className="text-muted-foreground hover:text-foreground h-6 w-6 border-transparent"
														icon={
															<Icon
																name={isRevealed ? 'eyeOff' : 'eye'}
																className="h-3.5 w-3.5"
															/>
														}
													/>
												</div>
											) : (
												<span className="text-muted-foreground">—</span>
											)}
										</TableCell>
										<TableCell size="small">
											{resolveAvailableSeatsLabel(lic)}
										</TableCell>
										<TableCell size="medium" className="text-xs">
											<div>Compra: {formatIsoDate(lic.purchaseDate)}</div>
											<div className="text-muted-foreground">
												Vence: {formatIsoDate(lic.expirationDate)}
											</div>
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={
													SOFTWARE_LICENSE_BADGE_VARIANT[lic.status] ??
													'neutral'
												}
												size="sm"
											>
												{SOFTWARE_LICENSE_STATUS_LABELS[lic.status] ??
													lic.status}
											</Badge>
										</TableCell>
										{showActionsColumn && (
											<TableCell
												size="small"
												align="right"
												stickyRight
												className="pe-2"
											>
												<div className="flex items-center justify-end gap-1">
													{canUpdate && (
														<IconButton
															label={`Editar licencia ${lic.contractCode || swName}`}
															size="sm"
															color="ghost"
															onClick={() => onEdit(lic)}
															className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
															icon={
																<Icon
																	name="edit"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
													{canDelete && (
														<IconButton
															label={`Eliminar licencia ${lic.contractCode || swName}`}
															size="sm"
															color="ghost"
															onClick={() => onDelete(lic)}
															className="text-rojo hover:bg-rojo/10 border-transparent"
															icon={
																<Icon
																	name="trash"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
												</div>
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
}
