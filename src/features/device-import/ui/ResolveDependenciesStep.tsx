import { memo, useState } from 'react'
import {
	ArrowLeft,
	ArrowRight,
	CheckCircle2,
	RefreshCw,
	Save,
	Search,
	X
} from 'lucide-react'
import {
	buildDependencyKey,
	IMPORT_ALIAS_ENTITY_LABELS,
	type ImportUnresolvedDependencyDto,
	type InlineImportAlias
} from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { cn } from '@/shared/lib/utils'
import { CatalogTargetSelector } from './CatalogTargetSelector'

interface ResolveDependenciesStepProps {
	dependencies: ImportUnresolvedDependencyDto[]
	resolvedMap: Record<string, InlineImportAlias>
	canManageAliases: boolean
	isPreviewLoading: boolean
	isSavingAliases: boolean
	onSelectMapping: (dependency: ImportUnresolvedDependencyDto, targetId: string) => void
	onClearMapping: (dependency: ImportUnresolvedDependencyDto) => void
	onRePreviewWithInline: () => void
	onSaveAliasesAndRePreview: () => void
	onBack: () => void
	onContinue: () => void
}

export const ResolveDependenciesStep = memo(
	({
		dependencies,
		resolvedMap,
		canManageAliases,
		isPreviewLoading,
		isSavingAliases,
		onSelectMapping,
		onClearMapping,
		onRePreviewWithInline,
		onSaveAliasesAndRePreview,
		onBack,
		onContinue
	}: ResolveDependenciesStepProps) => {
		const [manualOpenKeys, setManualOpenKeys] = useState<Record<string, boolean>>({})

		const resolvedCount = dependencies.reduce((acc, dep) => {
			const key = buildDependencyKey(dep.entityType, dep.normalizedSource, dep.sourceValue)
			return resolvedMap[key]?.targetId ? acc + 1 : acc
		}, 0)

		const isBusy = isPreviewLoading || isSavingAliases

		const toggleManual = (key: string) => {
			setManualOpenKeys(prev => ({ ...prev, [key]: !prev[key] }))
		}

		if (dependencies.length === 0) {
			return (
				<Card>
					<CardContent className="flex flex-col items-center gap-4 p-10 text-center">
						<div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
							<CheckCircle2 className="h-6 w-6" aria-hidden="true" />
						</div>
						<div className="space-y-1">
							<h2 className="text-lg font-semibold">
								¡Sin dependencias pendientes!
							</h2>
							<p className="text-muted-foreground max-w-md text-sm">
								Todos los valores de catálogo del archivo fueron resueltos
								correctamente.
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Volver"
								onClick={onBack}
								icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
							/>
							<Button
								type="button"
								color="blue"
								size="content"
								buttonSize="medium"
								text="Continuar a Confirmación"
								onClick={onContinue}
								icon={<ArrowRight className="h-4 w-4" aria-hidden />}
							/>
						</div>
					</CardContent>
				</Card>
			)
		}

		return (
			<div className="space-y-5">
				<Card>
					<CardContent className="space-y-4 p-6">
						<div className="flex flex-wrap items-start justify-between gap-3">
							<div className="space-y-1">
								<h2 className="text-lg font-semibold">
									2. Resolver dependencias de catálogo
								</h2>
								<p className="text-muted-foreground text-sm">
									Asocia los valores no reconocidos del Excel con registros reales
									del catálogo. Puedes probar los mapeos en vista previa o
									guardarlos como alias permanentes.
								</p>
							</div>
							<Badge
								variant={
									resolvedCount === dependencies.length
										? 'success-soft'
										: 'warning-soft'
								}
								size="md"
							>
								{resolvedCount} de {dependencies.length} resueltas
							</Badge>
						</div>

						<div className="border-border overflow-x-auto rounded-lg border">
							<table className="w-full min-w-[780px] text-left text-sm">
								<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
									<tr>
										<th className="w-40 px-4 py-3 font-semibold">Entidad</th>
										<th className="w-72 px-4 py-3 font-semibold">
											Valor en Excel / Motivo
										</th>
										<th className="px-4 py-3 font-semibold">
											Mapeo destino en catálogo
										</th>
									</tr>
								</thead>
								<tbody className="divide-border divide-y">
									{dependencies.map(dep => {
										const key = buildDependencyKey(
											dep.entityType,
											dep.normalizedSource,
											dep.sourceValue
										)
										const selected = resolvedMap[key]
										const showManual =
											Boolean(manualOpenKeys[key]) ||
											dep.suggestions.length === 0
										const matchedSuggestion = selected
											? dep.suggestions.find(s => s.id === selected.targetId)
											: undefined

										return (
											<tr key={key} className="align-top">
												<td className="px-4 py-3.5">
													<Badge variant="info-soft" size="sm">
														{IMPORT_ALIAS_ENTITY_LABELS[dep.entityType]}
													</Badge>
												</td>
												<td className="space-y-1 px-4 py-3.5">
													<p className="text-foreground font-semibold break-words">
														{dep.sourceValue}
													</p>
													<p className="text-muted-foreground text-xs">
														{dep.reason}
													</p>
													<p className="text-muted-foreground text-xs">
														<span className="text-foreground font-medium">
															{dep.affectedRowsCount} fila(s)
														</span>
														{dep.sampleRowNumbers.length > 0 && (
															<>
																{' '}
																(ej. #
																{dep.sampleRowNumbers
																	.slice(0, 5)
																	.join(', #')}
																)
															</>
														)}
													</p>
												</td>
												<td className="space-y-2.5 px-4 py-3.5">
													{dep.suggestions.length > 0 && (
														<div className="flex flex-wrap gap-1.5">
															{dep.suggestions.map(suggestion => {
																const isSelected =
																	selected?.targetId ===
																	suggestion.id
																const pct = Math.round(
																	suggestion.confidence * 100
																)
																return (
																	<button
																		key={suggestion.id}
																		type="button"
																		disabled={isBusy}
																		onClick={() =>
																			onSelectMapping(
																				dep,
																				suggestion.id
																			)
																		}
																		className={cn(
																			'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors',
																			isSelected
																				? 'border-azul bg-azul text-white dark:border-azul-400'
																				: 'border-border bg-background hover:bg-muted'
																		)}
																	>
																		<span className="font-medium">
																			{suggestion.label}
																		</span>
																		<span
																			className={cn(
																				'rounded px-1 py-0.5 text-[10px] font-semibold',
																				isSelected
																					? 'bg-white/20 text-white'
																					: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
																			)}
																		>
																			{pct}%
																		</span>
																	</button>
																)
															})}
														</div>
													)}

													<div className="flex flex-wrap items-center gap-2">
														{dep.suggestions.length > 0 && (
															<button
																type="button"
																onClick={() => toggleManual(key)}
																className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
															>
																<Search
																	className="h-3.5 w-3.5"
																	aria-hidden="true"
																/>
																{showManual
																	? 'Ocultar buscador de catálogo'
																	: 'Buscar otro en el catálogo'}
															</button>
														)}

														{selected && (
															<div className="inline-flex items-center gap-1.5">
																<Badge
																	variant="success-soft"
																	size="sm"
																>
																	Seleccionado:{' '}
																	{matchedSuggestion?.label ??
																		selected.targetId}
																</Badge>
																<button
																	type="button"
																	onClick={() =>
																		onClearMapping(dep)
																	}
																	disabled={isBusy}
																	aria-label={`Quitar mapeo de ${dep.sourceValue}`}
																	className="text-muted-foreground hover:text-destructive rounded p-0.5"
																>
																	<X
																		className="h-3.5 w-3.5"
																		aria-hidden="true"
																	/>
																</button>
															</div>
														)}
													</div>

													{showManual && (
														<div className="max-w-md pt-1">
															<CatalogTargetSelector
																entityType={dep.entityType}
																value={selected?.targetId ?? ''}
																disabled={isBusy}
																name={`dep-${key}`}
																onChange={targetId => {
																	if (targetId) {
																		onSelectMapping(
																			dep,
																			targetId
																		)
																	} else {
																		onClearMapping(dep)
																	}
																}}
															/>
														</div>
													)}
												</td>
											</tr>
										)
									})}
								</tbody>
							</table>
						</div>

						{resolvedCount < dependencies.length && (
							<p className="text-xs text-amber-700 dark:text-amber-300">
								Las filas asociadas a dependencias sin resolver permanecerán en
								estado <strong>Requiere revisión</strong> y serán omitidas al
								aplicar el lote.
							</p>
						)}

						<div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Volver"
								disabled={isBusy}
								onClick={onBack}
								icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
							/>

							<div className="flex flex-wrap items-center gap-2.5">
								<Button
									type="button"
									color="orange"
									size="content"
									buttonSize="medium"
									text="Probar mapeos en vista previa"
									disabled={resolvedCount === 0 || isBusy}
									onClick={onRePreviewWithInline}
									icon={
										isPreviewLoading ? (
											<CircleSpinningIcon width={18} />
										) : (
											<RefreshCw className="h-4 w-4" aria-hidden />
										)
									}
								/>

								{canManageAliases && (
									<Button
										type="button"
										color="green"
										size="content"
										buttonSize="medium"
										text="Guardar alias y re-analizar"
										disabled={resolvedCount === 0 || isBusy}
										onClick={onSaveAliasesAndRePreview}
										icon={
											isSavingAliases ? (
												<CircleSpinningIcon width={18} />
											) : (
												<Save className="h-4 w-4" aria-hidden />
											)
										}
									/>
								)}

								<Button
									type="button"
									color="blue"
									size="content"
									buttonSize="medium"
									text="Continuar a Confirmación"
									disabled={isBusy}
									onClick={onContinue}
									icon={<ArrowRight className="h-4 w-4" aria-hidden />}
								/>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		)
	}
)

ResolveDependenciesStep.displayName = 'ResolveDependenciesStep'
