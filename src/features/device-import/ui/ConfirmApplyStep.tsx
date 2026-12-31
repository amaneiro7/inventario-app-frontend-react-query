import { memo } from 'react'
import type {
	DeviceImportApplyDto,
	DeviceImportPreviewDto
} from '@/entities/deviceImport/domain/deviceImport.types'
import { cn } from '@/shared/lib/utils'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog } from '@/shared/ui/Modal/Modal'
import {
	CONFIRM_APPLY_PAGE_SIZE,
	useConfirmApplyStep
} from '../model/useConfirmApplyStep'
import { ConfirmPreviewTable } from './confirm/ConfirmPreviewTable'
import { ImportApplyReport } from './ImportApplyReport'
import { ImportPaginationBar } from './shared/ImportPaginationBar'
import { Icon } from '@/shared/ui/icon/Icon'
import Typography from '@/shared/ui/Typography'



interface ConfirmApplyStepProps {
	preview: DeviceImportPreviewDto
	applyResult: DeviceImportApplyDto | null
	selectedRowNumbers: Set<number>
	inlineAliasesCount: number
	persistInlineAliases: boolean
	canApply: boolean
	canManageAliases: boolean
	isApplying: boolean
	onToggleRow: (rowNumber: number) => void
	onToggleAllApplicable: (checked: boolean) => void
	onPersistInlineAliasesChange: (checked: boolean) => void
	onConfirmApply: () => void
	onBack: () => void
	onReset: () => void
	onOpenErrorsSheet: () => void
}

export const ConfirmApplyStep = memo(
	({
		preview,
		applyResult,
		selectedRowNumbers,
		inlineAliasesCount,
		persistInlineAliases,
		canApply,
		canManageAliases,
		isApplying,
		onToggleRow,
		onToggleAllApplicable,
		onPersistInlineAliasesChange,
		onConfirmApply,
		onBack,
		onReset,
		onOpenErrorsSheet
	}: ConfirmApplyStepProps) => {
		const {
			confirmDialogRef,
			actionFilter,
			searchTerm,
			safePage,
			totalPages,
			applicableItems,
			filteredItems,
			paginatedItems,
			allApplicableSelected,
			expandedRows,
			filterOptions,
			setPage,
			handleActionFilterChange,
			handleSearchChange,
			toggleExpand,
			openConfirmDialog,
			closeConfirmDialog
		} = useConfirmApplyStep({ preview, selectedRowNumbers })

		if (applyResult) {
			return (
				<ImportApplyReport
					applyResult={applyResult}
					onReset={onReset}
					onOpenErrorsSheet={onOpenErrorsSheet}
				/>
			)
		}

		return (
			<>
				<Card>
					<CardContent className="space-y-4 p-6">
						<div className="space-y-1">
							<Typography variant="h4" weight="semibold" color="foreground">
								3. Confirmar y aplicar cambios
							</Typography>
							<Typography
								variant="p"
								option="small"
								color="gray-600"
								className="dark:text-slate-400"
							>
								Revisa las diferencias por equipo y selecciona las filas{' '}
								<strong>Crear</strong> o <strong>Actualizar</strong> que deseas
								aplicar. Las filas <strong>Sin cambios</strong> y{' '}
								<strong>Requiere revisión</strong> se omiten automáticamente.
							</Typography>
						</div>

						<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
							<fieldset className="flex flex-wrap gap-1.5">
								<legend className="sr-only">Filtrar por acción</legend>
								{filterOptions.map(opt => {
									const isActive = actionFilter === opt.key
									return (
										<button
											key={opt.key}
											type="button"
											aria-pressed={isActive}
											onClick={() => handleActionFilterChange(opt.key)}
											className={cn(
												'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
												isActive
													? 'border-azul bg-azul dark:border-azul-400 text-white'
													: 'border-border bg-background hover:bg-muted'
											)}
										>
											<span>{opt.label}</span>
											<span
												className={cn(
													'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
													isActive
														? 'bg-white/20 text-white'
														: 'bg-muted text-muted-foreground'
												)}
											>
												{opt.count}
											</span>
										</button>
									)
								})}
							</fieldset>

							<div className="relative w-full lg:w-72">
								<Icon name='search'
									className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2"
									aria-hidden="true"
								/>
								<input
									type="search"
									value={searchTerm}
									onChange={event => handleSearchChange(event.target.value)}
									placeholder="Buscar serial, equipo, IP, ubicación..."
									className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul h-9 w-full rounded-lg border pr-3 pl-8 text-xs focus-visible:ring-2 focus-visible:outline-none"
								/>
							</div>
						</div>

						<div className="bg-muted/30 border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs">
							<label className="flex cursor-pointer items-center gap-2 font-medium">
								<input
									type="checkbox"
									checked={allApplicableSelected}
									disabled={applicableItems.length === 0 || isApplying}
									onChange={event => onToggleAllApplicable(event.target.checked)}
									className="accent-azul h-4 w-4 rounded"
								/>
								<span>
									Seleccionar todas las filas aplicables (Crear / Actualizar)
								</span>
							</label>
							<span className="text-muted-foreground">
								<strong className="text-foreground">
									{selectedRowNumbers.size}
								</strong>{' '}
								de {applicableItems.length} seleccionada(s)
							</span>
						</div>

						{actionFilter === 'NEEDS_REVIEW' &&
							preview.unresolvedDependencies.length > 0 && (
								<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
									<span>
										Las filas en <strong>Requiere revisión</strong> no se pueden
										seleccionar hasta resolver sus dependencias pendientes o
										corregir los datos en el Excel.
									</span>
									<button
										type="button"
										onClick={onBack}
										className="bg-background inline-flex shrink-0 items-center gap-1.5 rounded-md border border-amber-500/40 px-3 py-1.5 font-semibold transition-colors hover:bg-amber-500/10"
									>
										<Icon name='arrowLeft' className="h-3.5 w-3.5" aria-hidden="true" />
										Ir a Resolver Dependencias (
										{preview.unresolvedDependencies.length})
									</button>
								</div>
							)}

						<ConfirmPreviewTable
							items={paginatedItems}
							selectedRowNumbers={selectedRowNumbers}
							expandedRows={expandedRows}
							isApplying={isApplying}
							onToggleRow={onToggleRow}
							onToggleExpand={toggleExpand}
						/>

						<ImportPaginationBar
							page={safePage}
							totalPages={totalPages}
							pageSize={CONFIRM_APPLY_PAGE_SIZE}
							totalItems={filteredItems.length}
							onPageChange={setPage}
						/>

						{inlineAliasesCount > 0 && canManageAliases && (
							<label className="border-border bg-muted/30 flex cursor-pointer items-center gap-2.5 rounded-lg border px-4 py-3 text-sm">
								<input
									type="checkbox"
									checked={persistInlineAliases}
									disabled={isApplying}
									onChange={event =>
										onPersistInlineAliasesChange(event.target.checked)
									}
									className="accent-azul h-4 w-4 rounded"
								/>
								<span>
									Guardar los <strong>{inlineAliasesCount}</strong> alias
									temporales en el diccionario para futuras importaciones
								</span>
							</label>
						)}

						{!canApply && (
							<p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
								Tienes permiso de vista previa (<code>imports:preview</code>), pero
								no permiso para ejecutar la importación (<code>imports:apply</code>
								).
							</p>
						)}

						<div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Volver"
								disabled={isApplying}
								onClick={onBack}
								icon={<Icon name='arrowLeft' className="h-4 w-4" aria-hidden />}
							/>

							{canApply && (
								<Button
									type="button"
									color="green"
									size="content"
									buttonSize="medium"
									text={
										isApplying
											? 'Aplicando importación...'
											: `Aplicar importación (${selectedRowNumbers.size} filas)`
									}
									disabled={selectedRowNumbers.size === 0 || isApplying}
									onClick={openConfirmDialog}
									icon={
										isApplying ? (
											<CircleSpinningIcon width={18} />
										) : (
											<Icon name='play' className="h-4 w-4" aria-hidden />
										)
									}
								/>
							)}
						</div>
					</CardContent>
				</Card>

				<Dialog
					ref={confirmDialogRef}
					ariaLabel="Confirmar importación masiva de equipos"
					size="md"
				>
					<ConfirmationModal
						title="Confirmar importación masiva"
						onCancel={closeConfirmDialog}
						onConfirm={() => {
							closeConfirmDialog()
							onConfirmApply()
						}}
						description={
							<>
								Se aplicarán{' '}
								<strong>{selectedRowNumbers.size} fila(s)</strong> (crear /
								actualizar) desde la hoja <strong>{preview.sheetName}</strong>. Las
								filas sin cambios o en revisión serán omitidas automáticamente.
							</>
						}
					/>
				</Dialog>
			</>
		)
	}
)

ConfirmApplyStep.displayName = 'ConfirmApplyStep'
