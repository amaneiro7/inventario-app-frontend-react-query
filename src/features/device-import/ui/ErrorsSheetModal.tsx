import { memo } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { ImportErrorsSheetDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import { IconButton } from '@/shared/ui/Button'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import Typography from '@/shared/ui/Typography'
import { useErrorsSheetModal } from '../model/useErrorsSheetModal'

interface ErrorsSheetModalProps {
	errorsSheet: ImportErrorsSheetDto | null
	dialogRef: React.RefObject<ModalRef | null>
	onClose: () => void
}

export const ErrorsSheetModal = memo(
	({ errorsSheet, dialogRef, onClose }: ErrorsSheetModalProps) => {
		const { sortedErrorTypes, sampleRows, hasDistribution, hasSample } =
			useErrorsSheetModal(errorsSheet)

		return (
			<Dialog ref={dialogRef} ariaLabel="Resumen de Hoja Errores" size="xl">
				<div className="bg-card text-foreground flex max-h-[85vh] flex-col">
					<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
						<div className="flex flex-wrap items-center gap-2.5">
							<AlertTriangle
								className="h-5 w-5 shrink-0 text-amber-500"
								aria-hidden="true"
							/>
							<Typography variant="h4" weight="semibold" color="foreground">
								Resumen de Hoja Errores
							</Typography>
							{errorsSheet && (
								<Badge variant="warning-soft" size="sm">
									{errorsSheet.totalRows} registro(s)
								</Badge>
							)}
						</div>
						<IconButton
							label="Cerrar resumen de errores"
							color="ghost"
							size="sm"
							icon={<X className="h-4 w-4" />}
							onClick={onClose}
						/>
					</div>

					<div className="space-y-5 overflow-y-auto p-6">
						{!errorsSheet ? (
							<Typography
								variant="p"
								option="small"
								color="gray-600"
								className="dark:text-slate-400"
							>
								No hay datos de hoja de errores para mostrar.
							</Typography>
						) : (
							<>
								{hasDistribution && (
									<div className="space-y-2.5">
										<Typography variant="h6" weight="semibold" color="foreground">
											Distribución por tipo de error
										</Typography>
										<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
											{sortedErrorTypes.map(([errorType, count]) => (
												<div
													key={errorType}
													className="border-border bg-muted/40 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm"
												>
													<Typography
														variant="span"
														option="small"
														weight="medium"
														className="truncate"
													>
														{errorType}
													</Typography>
													<Badge variant="danger-soft" size="sm">
														{count}
													</Badge>
												</div>
											))}
										</div>
									</div>
								)}

								{hasSample && (
									<div className="space-y-2.5">
										<Typography variant="h6" weight="semibold" color="foreground">
											Muestra de equipos con error ({sampleRows.length})
										</Typography>
										<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
											<Table className="w-full min-w-135">
												<TableHeader>
													<TableRow>
														<TableHead size="medium">IP</TableHead>
														<TableHead size="large">
															Nombre / Equipo
														</TableHead>
														<TableHead size="auto">Error</TableHead>
													</TableRow>
												</TableHeader>
												<TableBody>
													{sampleRows.map((row, index) => (
														<TableRow
															key={`${row.ip ?? 'ip'}-${row.nombre ?? 'name'}-${index}`}
														>
															<TableCell
																size="medium"
																className="font-mono"
															>
																{row.ip ?? '—'}
															</TableCell>
															<TableCell
																size="large"
																className="font-medium"
															>
																{row.nombre ?? '—'}
															</TableCell>
															<TableCell
																size="auto"
																className="text-muted-foreground h-auto py-2 pr-3 align-top whitespace-normal"
															>
																{row.error ?? '—'}
															</TableCell>
														</TableRow>
													))}
												</TableBody>
											</Table>
										</TableScrollContainer>
									</div>
								)}
							</>
						)}
					</div>
				</div>
			</Dialog>
		)
	}
)

ErrorsSheetModal.displayName = 'ErrorsSheetModal'
