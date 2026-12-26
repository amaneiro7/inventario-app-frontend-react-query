import { memo, useMemo } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { ImportErrorsSheetDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'

interface ErrorsSheetModalProps {
	errorsSheet: ImportErrorsSheetDto | null
	dialogRef: React.RefObject<ModalRef | null>
	onClose: () => void
}

export const ErrorsSheetModal = memo(
	({ errorsSheet, dialogRef, onClose }: ErrorsSheetModalProps) => {
		const sortedErrorTypes = useMemo(() => {
			if (!errorsSheet?.byErrorType) return []
			return Object.entries(errorsSheet.byErrorType).sort((a, b) => b[1] - a[1])
		}, [errorsSheet])

		return (
			<Dialog ref={dialogRef} ariaLabel="Resumen de Hoja Errores" size="xl">
				<div className="bg-card text-foreground flex max-h-[85vh] flex-col">
					<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
						<div className="flex flex-wrap items-center gap-2.5">
							<AlertTriangle
								className="h-5 w-5 shrink-0 text-amber-500"
								aria-hidden="true"
							/>
							<h2 className="text-lg font-semibold">Resumen de Hoja Errores</h2>
							{errorsSheet && (
								<Badge variant="warning-soft" size="sm">
									{errorsSheet.totalRows} registro(s)
								</Badge>
							)}
						</div>
						<button
							type="button"
							onClick={onClose}
							aria-label="Cerrar resumen de errores"
							className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5 transition-colors"
						>
							<X className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-5 overflow-y-auto p-6">
						{!errorsSheet ? (
							<p className="text-muted-foreground text-sm">
								No hay datos de hoja de errores para mostrar.
							</p>
						) : (
							<>
								{sortedErrorTypes.length > 0 && (
									<div className="space-y-2.5">
										<h3 className="text-sm font-semibold">
											Distribución por tipo de error
										</h3>
										<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
											{sortedErrorTypes.map(([errorType, count]) => (
												<div
													key={errorType}
													className="border-border bg-muted/40 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm"
												>
													<span className="truncate font-medium">
														{errorType}
													</span>
													<Badge variant="danger-soft" size="sm">
														{count}
													</Badge>
												</div>
											))}
										</div>
									</div>
								)}

								{errorsSheet.sample.length > 0 && (
									<div className="space-y-2.5">
										<h3 className="text-sm font-semibold">
											Muestra de equipos con error ({errorsSheet.sample.length}
											)
										</h3>
										<div className="border-border overflow-x-auto rounded-lg border">
											<table className="w-full text-left text-sm">
												<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
													<tr>
														<th className="px-3 py-2.5 font-semibold">
															IP
														</th>
														<th className="px-3 py-2.5 font-semibold">
															Nombre / Equipo
														</th>
														<th className="px-3 py-2.5 font-semibold">
															Error
														</th>
													</tr>
												</thead>
												<tbody className="divide-border divide-y">
													{errorsSheet.sample.map((row, index) => (
														<tr
															key={`${row.ip ?? 'ip'}-${row.nombre ?? 'name'}-${index}`}
															className="hover:bg-muted/30"
														>
															<td className="px-3 py-2 font-mono text-xs whitespace-nowrap">
																{row.ip ?? '—'}
															</td>
															<td className="px-3 py-2 font-medium whitespace-nowrap">
																{row.nombre ?? '—'}
															</td>
															<td className="text-muted-foreground px-3 py-2 text-xs">
																{row.error ?? '—'}
															</td>
														</tr>
													))}
												</tbody>
											</table>
										</div>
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
