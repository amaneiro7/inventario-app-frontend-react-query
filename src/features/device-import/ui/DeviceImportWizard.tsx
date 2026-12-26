import { memo, useCallback, useMemo, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import {
	buildDependencyKey,
	type DeviceImportApplyDto,
	type DeviceImportPreviewDto,
	type ImportUnresolvedDependencyDto,
	type InlineImportAlias
} from '@/entities/deviceImport/domain/deviceImport.types'
import {
	useApplyDeviceImport,
	usePreviewDeviceImport,
	useSaveImportAliases
} from '@/entities/deviceImport/infra/useDeviceImportQueries'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import { cn } from '@/shared/lib/utils'
import { ConfirmApplyStep } from './ConfirmApplyStep'
import { ErrorsSheetModal } from './ErrorsSheetModal'
import { ResolveDependenciesStep } from './ResolveDependenciesStep'
import { UploadPreviewStep } from './UploadPreviewStep'

type WizardStep = 1 | 2 | 3

interface DeviceImportWizardProps {
	canApply: boolean
	canManageAliases: boolean
}

const STEPS: Array<{ step: WizardStep; title: string; subtitle: string }> = [
	{ step: 1, title: 'Carga y Vista Previa', subtitle: 'Subir .xlsx y analizar' },
	{ step: 2, title: 'Resolver Dependencias', subtitle: 'Mapear alias faltantes' },
	{ step: 3, title: 'Confirmar y Aplicar', subtitle: 'Revisar diffs y ejecutar' }
]

export const DeviceImportWizard = memo(
	({ canApply, canManageAliases }: DeviceImportWizardProps) => {
		const errorsDialogRef = useRef<ModalRef>(null)

		const [currentStep, setCurrentStep] = useState<WizardStep>(1)
		const [file, setFile] = useState<File | null>(null)
		const [defaultHardDriveTypeId, setDefaultHardDriveTypeId] = useState('')
		const [preview, setPreview] = useState<DeviceImportPreviewDto | null>(null)
		const [inlineAliasMap, setInlineAliasMap] = useState<Record<string, InlineImportAlias>>({})
		const [selectedRowNumbers, setSelectedRowNumbers] = useState<Set<number>>(() => new Set())
		const [persistInlineAliases, setPersistInlineAliases] = useState(true)
		const [applyResult, setApplyResult] = useState<DeviceImportApplyDto | null>(null)

		const previewMutation = usePreviewDeviceImport()
		const applyMutation = useApplyDeviceImport()
		const saveAliasesMutation = useSaveImportAliases()

		const inlineAliases = useMemo(() => Object.values(inlineAliasMap), [inlineAliasMap])

		const syncSelectionFromPreview = useCallback((nextPreview: DeviceImportPreviewDto) => {
			const nextSelection = new Set<number>()
			for (const item of nextPreview.items) {
				if (item.action === 'CREATE' || item.action === 'UPDATE') {
					nextSelection.add(item.rowNumber)
				}
			}
			setSelectedRowNumbers(nextSelection)
		}, [])

		const executePreview = useCallback(
			async (aliasesToUse: InlineImportAlias[], autoAdvance: boolean) => {
				if (!file) return
				try {
					const data = await previewMutation.mutateAsync({
						file,
						inlineAliases: aliasesToUse,
						defaultHardDriveTypeId: defaultHardDriveTypeId || undefined
					})
					setPreview(data)
					setApplyResult(null)
					syncSelectionFromPreview(data)
					if (autoAdvance) {
						setCurrentStep(data.unresolvedDependencies.length > 0 ? 2 : 3)
					}
				} catch {
					// El hook ya notifica el error mediante EventManager
				}
			},
			[file, defaultHardDriveTypeId, previewMutation, syncSelectionFromPreview]
		)

		const handleFileChange = useCallback((nextFile: File | null) => {
			setFile(nextFile)
			setPreview(null)
			setApplyResult(null)
			setInlineAliasMap({})
			setSelectedRowNumbers(new Set())
			setCurrentStep(1)
		}, [])

		const handleSelectMapping = useCallback(
			(dependency: ImportUnresolvedDependencyDto, targetId: string) => {
				const key = buildDependencyKey(
					dependency.entityType,
					dependency.normalizedSource,
					dependency.sourceValue
				)
				setInlineAliasMap(prev => ({
					...prev,
					[key]: {
						entityType: dependency.entityType,
						sourceValue: dependency.sourceValue,
						targetId
					}
				}))
			},
			[]
		)

		const handleClearMapping = useCallback((dependency: ImportUnresolvedDependencyDto) => {
			const key = buildDependencyKey(
				dependency.entityType,
				dependency.normalizedSource,
				dependency.sourceValue
			)
			setInlineAliasMap(prev => {
				const next = { ...prev }
				delete next[key]
				return next
			})
		}, [])

		const handleSaveAliasesAndRePreview = useCallback(async () => {
			if (!file || inlineAliases.length === 0) return
			try {
				await saveAliasesMutation.mutateAsync(inlineAliases)
				setInlineAliasMap({})
				await executePreview([], true)
			} catch {
				// Notificado por el hook
			}
		}, [file, inlineAliases, saveAliasesMutation, executePreview])

		const handleToggleRow = useCallback((rowNumber: number) => {
			setSelectedRowNumbers(prev => {
				const next = new Set(prev)
				if (next.has(rowNumber)) {
					next.delete(rowNumber)
				} else {
					next.add(rowNumber)
				}
				return next
			})
		}, [])

		const handleToggleAllApplicable = useCallback(
			(checked: boolean) => {
				if (!preview || !checked) {
					setSelectedRowNumbers(new Set())
					return
				}
				syncSelectionFromPreview(preview)
			},
			[preview, syncSelectionFromPreview]
		)

		const handleConfirmApply = useCallback(async () => {
			if (!file || !preview) return
			const applicableCount = preview.items.filter(
				item => item.action === 'CREATE' || item.action === 'UPDATE'
			).length
			const sendRowNumbers =
				selectedRowNumbers.size > 0 && selectedRowNumbers.size < applicableCount
					? Array.from(selectedRowNumbers)
					: undefined

			try {
				const result = await applyMutation.mutateAsync({
					file,
					inlineAliases,
					persistInlineAliases: canManageAliases ? persistInlineAliases : false,
					rowNumbers: sendRowNumbers,
					defaultHardDriveTypeId: defaultHardDriveTypeId || undefined
				})
				setApplyResult(result)
			} catch {
				// Notificado por el hook
			}
		}, [
			file,
			preview,
			selectedRowNumbers,
			inlineAliases,
			canManageAliases,
			persistInlineAliases,
			defaultHardDriveTypeId,
			applyMutation
		])

		const handleReset = useCallback(() => {
			setFile(null)
			setDefaultHardDriveTypeId('')
			setPreview(null)
			setInlineAliasMap({})
			setSelectedRowNumbers(new Set())
			setPersistInlineAliases(true)
			setApplyResult(null)
			setCurrentStep(1)
		}, [])

		const activeErrorsSheet = applyResult?.errorsSheet ?? preview?.errorsSheet ?? null

		return (
			<div className="space-y-6">
				<nav aria-label="Pasos de importación masiva">
					<ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
						{STEPS.map(item => {
							const isActive = currentStep === item.step
							const isCompleted =
								(item.step === 1 && Boolean(preview)) ||
								(item.step === 2 &&
									Boolean(preview) &&
									(preview?.unresolvedDependencies.length === 0 ||
										currentStep === 3)) ||
								Boolean(applyResult)
							const isClickable = item.step === 1 || Boolean(preview)

							return (
								<li key={item.step}>
									<button
										type="button"
										disabled={!isClickable}
										onClick={() => isClickable && setCurrentStep(item.step)}
										className={cn(
											'flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors',
											isActive
												? 'border-azul bg-azul/5 dark:border-azul-400'
												: 'border-border bg-card',
											isClickable && !isActive && 'hover:bg-muted/50',
											!isClickable && 'cursor-not-allowed opacity-60'
										)}
									>
										<span
											className={cn(
												'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
												isActive
													? 'bg-azul text-white'
													: isCompleted
														? 'bg-emerald-600 text-white'
														: 'bg-muted text-muted-foreground'
											)}
										>
											{isCompleted && !isActive ? (
												<Check className="h-4 w-4" aria-hidden="true" />
											) : (
												item.step
											)}
										</span>
										<div className="min-w-0">
											<p className="truncate text-sm font-semibold">
												{item.title}
											</p>
											<p className="text-muted-foreground truncate text-xs">
												{item.subtitle}
											</p>
										</div>
									</button>
								</li>
							)
						})}
					</ol>
				</nav>

				{currentStep === 1 && (
					<UploadPreviewStep
						file={file}
						defaultHardDriveTypeId={defaultHardDriveTypeId}
						preview={preview}
						isPreviewLoading={previewMutation.isPending}
						onFileChange={handleFileChange}
						onDefaultHardDriveTypeChange={setDefaultHardDriveTypeId}
						onPreview={() => executePreview(inlineAliases, true)}
						onOpenErrorsSheet={() => errorsDialogRef.current?.handleOpen()}
						onGoToStep={step => setCurrentStep(step)}
					/>
				)}

				{currentStep === 2 && preview && (
					<ResolveDependenciesStep
						dependencies={preview.unresolvedDependencies}
						resolvedMap={inlineAliasMap}
						canManageAliases={canManageAliases}
						isPreviewLoading={previewMutation.isPending}
						isSavingAliases={saveAliasesMutation.isPending}
						onSelectMapping={handleSelectMapping}
						onClearMapping={handleClearMapping}
						onRePreviewWithInline={() => executePreview(inlineAliases, false)}
						onSaveAliasesAndRePreview={handleSaveAliasesAndRePreview}
						onBack={() => setCurrentStep(1)}
						onContinue={() => setCurrentStep(3)}
					/>
				)}

				{currentStep === 3 && preview && (
					<ConfirmApplyStep
						preview={preview}
						applyResult={applyResult}
						selectedRowNumbers={selectedRowNumbers}
						inlineAliasesCount={inlineAliases.length}
						persistInlineAliases={persistInlineAliases}
						canApply={canApply}
						canManageAliases={canManageAliases}
						isApplying={applyMutation.isPending}
						onToggleRow={handleToggleRow}
						onToggleAllApplicable={handleToggleAllApplicable}
						onPersistInlineAliasesChange={setPersistInlineAliases}
						onConfirmApply={handleConfirmApply}
						onBack={() =>
							setCurrentStep(preview.unresolvedDependencies.length > 0 ? 2 : 1)
						}
						onReset={handleReset}
						onOpenErrorsSheet={() => errorsDialogRef.current?.handleOpen()}
					/>
				)}

				<ErrorsSheetModal
					errorsSheet={activeErrorsSheet}
					dialogRef={errorsDialogRef}
					onClose={() => errorsDialogRef.current?.handleClose()}
				/>
			</div>
		)
	}
)

DeviceImportWizard.displayName = 'DeviceImportWizard'
