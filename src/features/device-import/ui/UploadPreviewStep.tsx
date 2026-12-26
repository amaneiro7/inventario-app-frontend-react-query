import { lazy, memo, Suspense, useRef, useState } from 'react'
import {
	AlertTriangle,
	ArrowRight,
	FileSpreadsheet,
	Trash2,
	UploadCloud
} from 'lucide-react'
import type { DeviceImportPreviewDto } from '@/entities/deviceImport/domain/deviceImport.types'
import { validateImportExcelFile } from '@/entities/deviceImport/domain/value-object/ImportExcelFile'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { cn } from '@/shared/lib/utils'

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

function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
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
		const inputRef = useRef<HTMLInputElement>(null)
		const [isDragOver, setIsDragOver] = useState(false)
		const [fileError, setFileError] = useState<string | null>(null)

		const selectFile = (candidate: File | null) => {
			if (!candidate) {
				setFileError(null)
				onFileChange(null)
				return
			}
			const validationError = validateImportExcelFile(candidate)
			if (validationError) {
				setFileError(validationError)
				return
			}
			setFileError(null)
			onFileChange(candidate)
		}

		const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
			event.preventDefault()
			setIsDragOver(false)
			const droppedFile = event.dataTransfer.files?.[0] ?? null
			selectFile(droppedFile)
		}

		const summary = preview?.summary

		return (
			<div className="space-y-6">
				<Card>
					<CardContent className="space-y-5 p-6">
						<div className="space-y-1">
							<h2 className="text-lg font-semibold">1. Cargar archivo Excel (.xlsx)</h2>
							<p className="text-muted-foreground text-sm">
								El backend analizará la hoja <strong>Data</strong> (máx. 15 MB /
								2,000 filas) en modo vista previa sin modificar la base de datos.
								Si existe una hoja <strong>Errores</strong>, también se generará su
								resumen.
							</p>
						</div>

						<div
							onDragOver={event => {
								event.preventDefault()
								setIsDragOver(true)
							}}
							onDragLeave={() => setIsDragOver(false)}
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
											<p className="truncate text-sm font-semibold">
												{file.name}
											</p>
											<p className="text-muted-foreground text-xs">
												{formatFileSize(file.size)}
											</p>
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
										<p className="text-sm font-semibold">
											Arrastra tu archivo .xlsx aquí
										</p>
										<p className="text-muted-foreground text-xs">
											o selecciónalo desde tu equipo (máximo 15 MB)
										</p>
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
								onClick={() => inputRef.current?.click()}
							/>
						</div>

						{fileError && (
							<p role="alert" className="text-destructive text-sm font-medium">
								{fileError}
							</p>
						)}

						<div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,320px)_1fr]">
							<div className="space-y-1">
								<p className="text-muted-foreground text-xs font-medium">
									Tipo de disco por defecto (opcional)
								</p>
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
									<h3 className="text-base font-semibold">
										Resultado del análisis (Dry-run)
									</h3>
									<Badge variant="info-soft" size="sm">
										Hoja: {preview.sheetName}
									</Badge>
								</div>
								{preview.errorsSheet && preview.errorsSheet.totalRows > 0 && (
									<button
										type="button"
										onClick={onOpenErrorsSheet}
										className="border-amber-500/40 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:text-amber-200 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
									>
										<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
										Ver Hoja Errores ({summary.errorsSheetRows})
									</button>
								)}
							</div>

							<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
								<div className="border-border bg-muted/30 rounded-lg border p-3">
									<p className="text-muted-foreground text-xs">Total filas</p>
									<p className="mt-1 text-2xl font-bold">{summary.totalRows}</p>
								</div>
								<div className="border-emerald-500/30 bg-emerald-500/10 rounded-lg border p-3">
									<p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
										A crear
									</p>
									<p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
										{summary.toCreate}
									</p>
								</div>
								<div className="border-sky-500/30 bg-sky-500/10 rounded-lg border p-3">
									<p className="text-xs font-medium text-sky-700 dark:text-sky-300">
										A actualizar
									</p>
									<p className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-300">
										{summary.toUpdate}
									</p>
								</div>
								<div className="border-border bg-muted/30 rounded-lg border p-3">
									<p className="text-muted-foreground text-xs">Sin cambios</p>
									<p className="mt-1 text-2xl font-bold">{summary.unchanged}</p>
								</div>
								<div className="border-amber-500/30 bg-amber-500/10 rounded-lg border p-3">
									<p className="text-xs font-medium text-amber-800 dark:text-amber-300">
										Revisión
									</p>
									<p className="mt-1 text-2xl font-bold text-amber-800 dark:text-amber-300">
										{summary.needsReview}
									</p>
								</div>
								<div
									className={cn(
										'rounded-lg border p-3',
										summary.unresolvedDependenciesCount > 0
											? 'border-red-500/30 bg-red-500/10'
											: 'border-emerald-500/30 bg-emerald-500/10'
									)}
								>
									<p
										className={cn(
											'text-xs font-medium',
											summary.unresolvedDependenciesCount > 0
												? 'text-red-700 dark:text-red-300'
												: 'text-emerald-700 dark:text-emerald-300'
										)}
									>
										Dependencias
									</p>
									<p
										className={cn(
											'mt-1 text-2xl font-bold',
											summary.unresolvedDependenciesCount > 0
												? 'text-red-700 dark:text-red-300'
												: 'text-emerald-700 dark:text-emerald-300'
										)}
									>
										{summary.unresolvedDependenciesCount}
									</p>
								</div>
							</div>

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
