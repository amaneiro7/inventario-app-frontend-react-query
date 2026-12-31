import { memo } from 'react'
import { cn } from '@/shared/lib/utils'
import { ConfirmApplyStep } from './ConfirmApplyStep'
import { ErrorsSheetModal } from './ErrorsSheetModal'
import { ResolveDependenciesStep } from './ResolveDependenciesStep'
import { UploadPreviewStep } from './UploadPreviewStep'
import { Icon } from '@/shared/ui/icon/Icon';
import { useDeviceImportWizard, type WizardStep } from '../model/useDeviceImportWizard';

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
		const {
			errorsDialogRef,
			currentStep,
			setCurrentStep,
			file,
			defaultHardDriveTypeId,
			setDefaultHardDriveTypeId,
			preview,
			inlineAliasMap,
			inlineAliases,
			selectedRowNumbers,
			persistInlineAliases,
			setPersistInlineAliases,
			applyResult,
			activeErrorsSheet,
			isPreviewLoading,
			isApplying,
			isSavingAliases,
			runPreview,
			rePreviewWithInline,
			openErrorsModal,
			closeErrorsModal,
			handleFileChange,
			handleSelectMapping,
			handleClearMapping,
			handleSaveAliasesAndRePreview,
			handleToggleRow,
			handleToggleAllApplicable,
			handleConfirmApply,
			handleReset
		} = useDeviceImportWizard({ canManageAliases })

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
												<Icon name='check' className="h-4 w-4" aria-hidden="true" />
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
						isPreviewLoading={isPreviewLoading}
						onFileChange={handleFileChange}
						onDefaultHardDriveTypeChange={setDefaultHardDriveTypeId}
						onPreview={runPreview}
						onOpenErrorsSheet={openErrorsModal}
						onGoToStep={setCurrentStep}
					/>
				)}

				{currentStep === 2 && preview && (
					<ResolveDependenciesStep
						dependencies={preview.unresolvedDependencies}
						resolvedMap={inlineAliasMap}
						canManageAliases={canManageAliases}
						isPreviewLoading={isPreviewLoading}
						isSavingAliases={isSavingAliases}
						onSelectMapping={handleSelectMapping}
						onClearMapping={handleClearMapping}
						onRePreviewWithInline={rePreviewWithInline}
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
						isApplying={isApplying}
						onToggleRow={handleToggleRow}
						onToggleAllApplicable={handleToggleAllApplicable}
						onPersistInlineAliasesChange={setPersistInlineAliases}
						onConfirmApply={handleConfirmApply}
						onBack={() =>
							setCurrentStep(preview.unresolvedDependencies.length > 0 ? 2 : 1)
						}
						onReset={handleReset}
						onOpenErrorsSheet={openErrorsModal}
					/>
				)}

				<ErrorsSheetModal
					errorsSheet={activeErrorsSheet}
					dialogRef={errorsDialogRef}
					onClose={closeErrorsModal}
				/>
			</div>
		)
	}
)

DeviceImportWizard.displayName = 'DeviceImportWizard'
