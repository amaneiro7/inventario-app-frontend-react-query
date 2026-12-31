import { lazy, memo, Suspense } from 'react'
import {
	AlertTriangle,
	ArrowRight,
	FileSpreadsheet,
	Trash2,
	UploadCloud
} from 'lucide-react'
import type { DeviceImportPreviewDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import Typography from '@/shared/ui/Typography'
import { formatFileSize, useUploadPreviewStep } from '../model/useUploadPreviewStep'
import { UploadPreviewSummaryCards } from './upload/UploadPreviewSummaryCards'

const HardDriveTypeCombobox = lazy(() =>
	import('@/entities/devices/features/hardDrive/hardDriveType/infra/ui/HardDriveTypeComboBox').then(
		m => ({ default: m.HardDriveTypeCombobox })
	)
)

interface UploadPreviewStepProps {
	file: File | null
	defaultHardDriveTypeId: string
	preview: DeviceImportPreviewDto | null
	isPreviewLoading: boolean
	onFileChange: (file: File | null) => void
	onDefaultHardDriveTypeChange: (value: string) => void
	onPreview: () => void
	onOpenErrorsSheet: () => void
	onGoToStep: (step: 2 | 3) => void
}

export const UploadPreviewStep = memo(
	({
		file,
		defaultHardDriveTypeId,
		preview,
		isPreviewLoading,
		onFileChange,
		onDefaultHardDriveTypeChange,
		onPreview,
		onOpenErrorsSheet,
		onGoToStep
	}: UploadPreviewStepProps) => {
		const {
			inputRef,
			isDragOver,
			fileError,
			selectFile,
			handleDragOver,
			handleDragLeave,
			handleDrop,
			openFilePicker
		} = useUploadPreviewStep(onFileChange)

		const summary = preview?.summary

		return (
			<div className="space-y-6">
				<Card>
					<CardContent className="space-y-5 p-6">
						<div className="space-y-1">
							<Typography variant="h4" weight="semibold" color="foreground">
								1. Cargar archivo Excel (.xlsx)
							</Typography>
							<Typography
								variant="p"
								option="small"
								color="gray-600"
								className="dark:text-slate-400"
							>
								El backend analizará la hoja <strong>Data</strong> (máx. 15 MB /
								2,000 filas) en modo vista previa sin modificar la base de datos.
								Si existe una hoja <strong>Errores</strong>, también se generará su
								resumen.
							</Typography>
						</div>

						<div
							onDragOver={handleDragOver}
							onDragLeave={handleDragLeave}
							onDrop={handleDrop}
							className={cn(
								'border-border flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
								isDragOver && 'border-azul bg-azul/5 dark:border-azul-300'
							)}
						>
							<input
								ref={inputRef}
								type="file"
								accept=".xlsx"
								className="hidden"
								onChange={event => {
									selectFile(event.target.files?.[0] ?? null)
									event.target.value = ''
								}}
							/>

							{file ? (
								<div className="border-border bg-muted/40 flex w-full max-w-xl flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left">
									<div className="flex min-w-0 items-center gap-3">
										<FileSpreadsheet
											className="h-8 w-8 shrink-0 text-emerald-600 dark:text-emerald-400"
											aria-hidden="true"
										/>
										<div className="min-w-0">
											<Typography
												variant="p"
												option="small"
												weight="semibold"
												className="truncate"
											>
												{file.name}
											</Typography>
											<Typography
												variant="p"
												option="tiny"
												color="gray-600"
												className="dark:text-slate-400"
											>
												{formatFileSize(file.size)}
											</Typography>
										</div>
									</div>
									<button
										type="button"
										onClick={() => selectFile(null)}
										disabled={isPreviewLoading}
										className="text-muted-foreground hover:text-destructive inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
									>
										<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
										Quitar
									</button>
								</div>
							) : (
								<>
									<div className="bg-azul/10 text-azul dark:bg-azul-300/15 dark:text-azul-300 flex h-12 w-12 items-center justify-center rounded-full">
										<UploadCloud className="h-6 w-6" aria-hidden="true" />
									</div>
									<div className="space-y-1">
										<Typography variant="p" option="small" weight="semibold">
											Arrastra tu archivo .xlsx aquí
										</Typography>
										<Typography
											variant="p"
											option="tiny"
											color="gray-600"
											className="dark:text-slate-400"
										>
											o selecciónalo desde tu equipo (máximo 15 MB)
										</Typography>
									</div>
								</>
							)}

							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="small"
								text={file ? 'Cambiar archivo' : 'Seleccionar archivo .xlsx'}
								disabled={isPreviewLoading}
								onClick={openFilePicker}
							/>
						</div>

						{fileError && (
							<div role="alert">
								<Typography variant="p" option="small" weight="medium" color="rojo">
									{fileError}
								</Typography>
							</div>
						)}

						<div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,320px)_1fr]">
							<div className="space-y-1">
								<Typography
									variant="p"
									option="tiny"
									weight="medium"
									color="gray-600"
									className="dark:text-slate-400"
								>
									Tipo de disco por defecto (opcional)
								</Typography>
								<Suspense fallback={<InputFallback />}>
									<HardDriveTypeCombobox
										name="defaultHardDriveTypeId"
										value={defaultHardDriveTypeId}
										disabled={isPreviewLoading}
										handleChange={(_name, val) =>
											onDefaultHardDriveTypeChange(String(val ?? ''))
										}
									/>
								</Suspense>
							</div>
							<div className="flex flex-wrap items-center justify-end gap-3 md:pb-1">
								<Button
									type="button"
									color="blue"
									size="content"
									buttonSize="medium"
									text={
										isPreviewLoading
											? 'Analizando archivo...'
											: preview
												? 'Volver a analizar'
												: 'Analizar archivo (.xlsx)'
									}
									disabled={!file || isPreviewLoading}
									onClick={onPreview}
									icon={
										isPreviewLoading ? (
											<CircleSpinningIcon width={18} />
										) : (
											<FileSpreadsheet className="h-4 w-4" aria-hidden />
										)
									}
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				{preview && summary && (
					<Card>
						<CardContent className="space-y-5 p-6">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="flex flex-wrap items-center gap-2.5">
									<Typography variant="h4" weight="semibold" color="foreground">
										Resultado del análisis (Dry-run)
									</Typography>
									<Badge variant="info-soft" size="sm">
										Hoja: {preview.sheetName}
									</Badge>
								</div>
								{preview.errorsSheet && preview.errorsSheet.totalRows > 0 && (
									<button
										type="button"
										onClick={onOpenErrorsSheet}
										className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-200"
									>
										<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
										Ver Hoja Errores ({summary.errorsSheetRows})
									</button>
								)}
							</div>

							<UploadPreviewSummaryCards summary={summary} />

							<div className="flex flex-wrap items-center justify-end gap-3 pt-1">
								{preview.unresolvedDependencies.length > 0 && (
									<Button
										type="button"
										color="orange"
										size="content"
										buttonSize="medium"
										text={`Resolver dependencias (${preview.unresolvedDependencies.length})`}
										onClick={() => onGoToStep(2)}
										icon={<ArrowRight className="h-4 w-4" aria-hidden />}
									/>
								)}
								<Button
									type="button"
									color="blue"
									size="content"
									buttonSize="medium"
									text="Revisar cambios y aplicar"
									onClick={() => onGoToStep(3)}
									icon={<ArrowRight className="h-4 w-4" aria-hidden />}
								/>
							</div>
						</CardContent>
					</Card>
				)}
			</div>
		)
	}
)

UploadPreviewStep.displayName = 'UploadPreviewStep'
