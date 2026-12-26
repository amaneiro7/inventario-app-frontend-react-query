import { memo, useMemo, useRef, useState } from 'react'
import {
	ArrowLeft,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	Play,
	Search
} from 'lucide-react'
import {
	formatImportDiffField,
	formatImportDiffValue,
	IMPORT_ACTION_LABELS,
	type DeviceImportApplyDto,
	type DeviceImportPreviewDto,
	type ImportItemDiffDto,
	type ImportPreviewItemDto,
	type ImportRowAction
} from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { cn } from '@/shared/lib/utils'
import { ImportApplyReport } from './ImportApplyReport'

const PAGE_SIZE = 50

const ACTION_BADGE_VARIANT: Record<
	ImportRowAction,
	'success-soft' | 'info-soft' | 'neutral' | 'warning-soft'
> = {
	CREATE: 'success-soft',
	UPDATE: 'info-soft',
	UNCHANGED: 'neutral',
	NEEDS_REVIEW: 'warning-soft'
}

type ActionFilter = 'ALL' | ImportRowAction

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

function DiffRow({ diff }: { diff: ImportItemDiffDto }) {
	const oldText = formatImportDiffValue(diff.field, diff.oldValue, diff.oldLabel)
	const newText = formatImportDiffValue(diff.field, diff.newValue, diff.newLabel)
	return (
		<div className="bg-muted/40 flex flex-wrap items-baseline gap-1.5 rounded px-2 py-1 text-xs">
			<span className="text-foreground font-semibold">
				{formatImportDiffField(diff.field)}:
			</span>
			<span className="text-muted-foreground line-through">{oldText}</span>
			<span className="text-muted-foreground">→</span>
			<span className="font-semibold text-emerald-700 dark:text-emerald-300">{newText}</span>
		</div>
	)
}

function isRowApplicable(item: ImportPreviewItemDto): boolean {
	return item.action === 'CREATE' || item.action === 'UPDATE'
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
		const confirmDialogRef = useRef<ModalRef>(null)
		const [actionFilter, setActionFilter] = useState<ActionFilter>('ALL')
		const [searchTerm, setSearchTerm] = useState('')
		const [page, setPage] = useState(1)
		const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({})

		const applicableItems = useMemo(
			() => preview.items.filter(isRowApplicable),
			[preview.items]
		)

		const filteredItems = useMemo(() => {
			const query = searchTerm.trim().toLowerCase()
			return preview.items.filter(item => {
				if (actionFilter !== 'ALL' && item.action !== actionFilter) {
					return false
				}
				if (!query) return true
				return [
					String(item.rowNumber),
					item.serial,
					item.computerName,
					item.ipAddress,
					item.ubicacion,
					item.usuario
				]
					.filter(Boolean)
					.some(field => String(field).toLowerCase().includes(query))
			})
		}, [preview.items, actionFilter, searchTerm])

		const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
		const safePage = Math.min(page, totalPages)
		const paginatedItems = useMemo(() => {
			const start = (safePage - 1) * PAGE_SIZE
			return filteredItems.slice(start, start + PAGE_SIZE)
		}, [filteredItems, safePage])

		const allApplicableSelected =
			applicableItems.length > 0 && selectedRowNumbers.size === applicableItems.length

		const toggleExpand = (rowNumber: number) => {
			setExpandedRows(prev => ({ ...prev, [rowNumber]: !prev[rowNumber] }))
		}

		if (applyResult) {
			return (
				<ImportApplyReport
					applyResult={applyResult}
					onReset={onReset}
					onOpenErrorsSheet={onOpenErrorsSheet}
				/>
			)
		}

		const filterOptions: Array<{ key: ActionFilter; label: string; count: number }> = [
			{ key: 'ALL', label: 'Todas', count: preview.summary.totalRows },
			{ key: 'CREATE', label: 'Crear', count: preview.summary.toCreate },
			{ key: 'UPDATE', label: 'Actualizar', count: preview.summary.toUpdate },
			{ key: 'UNCHANGED', label: 'Sin cambios', count: preview.summary.unchanged },
			{
				key: 'NEEDS_REVIEW',
				label: 'Requiere revisión',
				count: preview.summary.needsReview
			}
		]

		return (
			<>
				<Card>
					<CardContent className="space-y-4 p-6">
						<div className="space-y-1">
							<h2 className="text-lg font-semibold">3. Confirmar y aplicar cambios</h2>
							<p className="text-muted-foreground text-sm">
								Revisa las diferencias por equipo y selecciona las filas{' '}
								<strong>Crear</strong> o <strong>Actualizar</strong> que deseas
								aplicar. Las filas <strong>Sin cambios</strong> y{' '}
								<strong>Requiere revisión</strong> se omiten automáticamente.
							</p>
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
											onClick={() => {
												setActionFilter(opt.key)
												setPage(1)
											}}
											className={cn(
												'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
												isActive
													? 'border-azul bg-azul text-white dark:border-azul-400'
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
								<Search
									className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2"
									aria-hidden="true"
								/>
								<input
									type="search"
									value={searchTerm}
									onChange={event => {
										setSearchTerm(event.target.value)
										setPage(1)
									}}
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
								<div className="border-amber-500/30 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
									<span>
										Las filas en <strong>Requiere revisión</strong> no se pueden
										seleccionar hasta resolver sus dependencias pendientes o
										corregir los datos en el Excel.
									</span>
									<button
										type="button"
										onClick={onBack}
										className="border-amber-500/40 bg-background hover:bg-amber-500/10 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 font-semibold transition-colors"
									>
										<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
										Ir a Resolver Dependencias (
										{preview.unresolvedDependencies.length})
									</button>
								</div>
							)}

						<div className="border-border overflow-x-auto rounded-lg border">
							<table className="w-full min-w-[860px] text-left text-sm">
								<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
									<tr>
										<th className="w-10 px-3 py-2.5">
											<span className="sr-only">Seleccionar</span>
										</th>
										<th className="w-36 px-3 py-2.5 font-semibold">
											Fila / Acción
										</th>
										<th className="w-52 px-3 py-2.5 font-semibold">
											Equipo / Serial / IP
										</th>
										<th className="w-52 px-3 py-2.5 font-semibold">
											Ubicación / Usuario
										</th>
										<th className="px-3 py-2.5 font-semibold">
											Diferencias / Alertas
										</th>
									</tr>
								</thead>
								<tbody className="divide-border divide-y">
									{paginatedItems.length === 0 ? (
										<tr>
											<td
												colSpan={5}
												className="text-muted-foreground px-4 py-8 text-center text-sm"
											>
												No hay filas que coincidan con el filtro actual.
											</td>
										</tr>
									) : (
										paginatedItems.map(item => {
											const applicable = isRowApplicable(item)
											const checked = selectedRowNumbers.has(item.rowNumber)
											const isExpanded = Boolean(expandedRows[item.rowNumber])
											const visibleDiffs = isExpanded
												? item.diffs
												: item.diffs.slice(0, 3)
											const hiddenDiffCount =
												item.diffs.length - visibleDiffs.length
											const checkboxTooltip =
												item.action === 'NEEDS_REVIEW'
													? 'Esta fila requiere revisión y se omitirá automáticamente. Resuelve sus dependencias en el Paso 2 o corrige los datos en el Excel.'
													: item.action === 'UNCHANGED'
														? 'Esta fila no presenta cambios respecto al inventario actual y se omitirá automáticamente.'
														: undefined

											return (
												<tr
													key={item.rowNumber}
													className={cn(
														'align-top',
														!applicable && 'bg-muted/15 opacity-80'
													)}
												>
													<td className="px-3 py-3">
														<span
															className={cn(
																'inline-flex',
																!applicable && 'cursor-help'
															)}
															title={checkboxTooltip}
														>
															<input
																type="checkbox"
																aria-label={`Seleccionar fila ${item.rowNumber}`}
																checked={checked}
																disabled={!applicable || isApplying}
																onChange={() =>
																	onToggleRow(item.rowNumber)
																}
																className="accent-azul mt-0.5 h-4 w-4 rounded"
															/>
														</span>
													</td>
													<td className="space-y-1 px-3 py-3">
														<div className="flex flex-wrap items-center gap-1.5">
															<span className="font-mono text-xs font-semibold">
																#{item.rowNumber}
															</span>
															<Badge
																variant={
																	ACTION_BADGE_VARIANT[
																		item.action
																	]
																}
																size="sm"
															>
																{IMPORT_ACTION_LABELS[item.action]}
															</Badge>
														</div>
														{item.matchedBy && (
															<p className="text-muted-foreground text-[11px]">
																Match: {item.matchedBy}
															</p>
														)}
													</td>
													<td className="space-y-0.5 px-3 py-3 text-xs">
														<p className="text-foreground font-semibold">
															{item.computerName ?? '—'}
														</p>
														<p className="text-muted-foreground font-mono">
															{item.serial ?? 'Sin serial'}
														</p>
														{item.ipAddress && (
															<p className="text-muted-foreground font-mono">
																{item.ipAddress}
															</p>
														)}
													</td>
													<td className="space-y-0.5 px-3 py-3 text-xs">
														<p className="text-foreground break-words">
															{item.ubicacion ?? '—'}
														</p>
														<p className="text-muted-foreground break-words">
															{item.usuario ?? 'Sin usuario'}
														</p>
													</td>
													<td className="space-y-1.5 px-3 py-3">
														{visibleDiffs.length > 0 && (
															<div className="space-y-1">
																{visibleDiffs.map((diff, idx) => (
																	<DiffRow
																		key={`${diff.field}-${idx}`}
																		diff={diff}
																	/>
																))}
															</div>
														)}

														{item.diffs.length > 3 && (
															<button
																type="button"
																onClick={() =>
																	toggleExpand(item.rowNumber)
																}
																className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
															>
																{isExpanded ? (
																	<>
																		<ChevronUp
																			className="h-3.5 w-3.5"
																			aria-hidden="true"
																		/>
																		Mostrar menos
																	</>
																) : (
																	<>
																		<ChevronDown
																			className="h-3.5 w-3.5"
																			aria-hidden="true"
																		/>
																		Ver {hiddenDiffCount} cambio(s)
																		más
																	</>
																)}
															</button>
														)}

														{item.warnings.map((warning, idx) => (
															<p
																key={`warn-${idx}`}
																className="text-xs text-amber-700 dark:text-amber-300"
															>
																⚠ {warning}
															</p>
														))}

														{item.reasons.map((reason, idx) => (
															<p
																key={`reason-${idx}`}
																className="text-xs text-red-700 dark:text-red-300"
															>
																• {reason}
															</p>
														))}

														{item.diffs.length === 0 &&
															item.warnings.length === 0 &&
															item.reasons.length === 0 && (
																<span className="text-muted-foreground text-xs">
																	Sin diferencias detectadas
																</span>
															)}
													</td>
												</tr>
											)
										})
									)}
								</tbody>
							</table>
						</div>

						{totalPages > 1 && (
							<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
								<span className="text-muted-foreground">
									Mostrando {(safePage - 1) * PAGE_SIZE + 1}–
									{Math.min(safePage * PAGE_SIZE, filteredItems.length)} de{' '}
									{filteredItems.length} fila(s)
								</span>
								<div className="flex items-center gap-1.5">
									<button
										type="button"
										disabled={safePage <= 1}
										onClick={() => setPage(p => Math.max(1, p - 1))}
										className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
									>
										<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
										Anterior
									</button>
									<span className="px-2 font-medium">
										Página {safePage} / {totalPages}
									</span>
									<button
										type="button"
										disabled={safePage >= totalPages}
										onClick={() => setPage(p => Math.min(totalPages, p + 1))}
										className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
									>
										Siguiente
										<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								</div>
							</div>
						)}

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
							<p className="border-amber-500/30 bg-amber-500/10 rounded-lg border px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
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
								icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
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
									onClick={() => confirmDialogRef.current?.handleOpen()}
									icon={
										isApplying ? (
											<CircleSpinningIcon width={18} />
										) : (
											<Play className="h-4 w-4" aria-hidden />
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
						onCancel={() => confirmDialogRef.current?.handleClose()}
						onConfirm={() => {
							confirmDialogRef.current?.handleClose()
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
