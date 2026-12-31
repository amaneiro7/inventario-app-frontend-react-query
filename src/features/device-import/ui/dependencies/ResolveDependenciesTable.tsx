import { memo } from 'react'
import { Search, X } from 'lucide-react'
import {
	buildDependencyKey,
	IMPORT_ALIAS_ENTITY_LABELS,
	type ImportUnresolvedDependencyDto,
	type InlineImportAlias
} from '@/entities/deviceImport/domain/deviceImport.types'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import Typography from '@/shared/ui/Typography'
import { CatalogTargetSelector } from '../CatalogTargetSelector'

interface ResolveDependenciesTableProps {
	dependencies: ImportUnresolvedDependencyDto[]
	resolvedMap: Record<string, InlineImportAlias>
	manualOpenKeys: Record<string, boolean>
	isBusy: boolean
	onToggleManual: (key: string) => void
	onSelectMapping: (dependency: ImportUnresolvedDependencyDto, targetId: string) => void
	onClearMapping: (dependency: ImportUnresolvedDependencyDto) => void
}

export const ResolveDependenciesTable = memo(
	({
		dependencies,
		resolvedMap,
		manualOpenKeys,
		isBusy,
		onToggleManual,
		onSelectMapping,
		onClearMapping
	}: ResolveDependenciesTableProps) => (
		<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
			<Table className="w-full min-w-195">
				<TableHeader>
					<TableRow>
						<TableHead size="medium">Entidad</TableHead>
						<TableHead size="xxLarge">Valor en Excel / Motivo</TableHead>
						<TableHead size="auto">Mapeo destino en catálogo</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{dependencies.map(dep => {
						const key = buildDependencyKey(
							dep.entityType,
							dep.normalizedSource,
							dep.sourceValue
						)
						const selected = resolvedMap[key]
						const showManual =
							Boolean(manualOpenKeys[key]) || dep.suggestions.length === 0
						const matchedSuggestion = selected
							? dep.suggestions.find(s => s.id === selected.targetId)
							: undefined

						return (
							<TableRow key={key}>
								<TableCell
									size="medium"
									className="h-auto py-3.5 align-top whitespace-normal"
								>
									<Badge variant="info-soft" size="sm">
										{IMPORT_ALIAS_ENTITY_LABELS[dep.entityType]}
									</Badge>
								</TableCell>
								<TableCell
									size="xxLarge"
									className="h-auto space-y-1 py-3.5 align-top whitespace-normal"
								>
									<Typography
										variant="p"
										option="tiny"
										weight="semibold"
										color="foreground"
										className="wrap-break-words"
									>
										{dep.sourceValue}
									</Typography>
									<Typography
										variant="p"
										option="tiny"
										color="gray-600"
										className="dark:text-slate-400"
									>
										{dep.reason}
									</Typography>
									<Typography
										variant="p"
										option="tiny"
										color="gray-600"
										className="dark:text-slate-400"
									>
										<span className="text-foreground font-medium">
											{dep.affectedRowsCount} fila(s)
										</span>
										{dep.sampleRowNumbers.length > 0 && (
											<>
												{' '}
												(ej. #{dep.sampleRowNumbers.slice(0, 5).join(', #')})
											</>
										)}
									</Typography>
								</TableCell>
								<TableCell
									size="auto"
									className="h-auto space-y-2.5 py-3.5 pr-3 align-top whitespace-normal"
								>
									{dep.suggestions.length > 0 && (
										<div className="flex flex-wrap gap-1.5">
											{dep.suggestions.map(suggestion => {
												const isSelected =
													selected?.targetId === suggestion.id
												const pct = Math.round(suggestion.confidence * 100)
												return (
													<button
														key={suggestion.id}
														type="button"
														disabled={isBusy}
														onClick={() =>
															onSelectMapping(dep, suggestion.id)
														}
														className={cn(
															'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors',
															isSelected
																? 'border-azul bg-azul dark:border-azul-400 text-white'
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
												onClick={() => onToggleManual(key)}
												className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
											>
												<Search className="h-3.5 w-3.5" aria-hidden="true" />
												{showManual
													? 'Ocultar buscador de catálogo'
													: 'Buscar otro en el catálogo'}
											</button>
										)}

										{selected && (
											<div className="inline-flex items-center gap-1.5">
												<Badge variant="success-soft" size="sm">
													Seleccionado:{' '}
													{matchedSuggestion?.label ?? selected.targetId}
												</Badge>
												<button
													type="button"
													onClick={() => onClearMapping(dep)}
													disabled={isBusy}
													aria-label={`Quitar mapeo de ${dep.sourceValue}`}
													className="text-muted-foreground hover:text-destructive rounded p-0.5"
												>
													<X className="h-3.5 w-3.5" aria-hidden="true" />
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
														onSelectMapping(dep, targetId)
													} else {
														onClearMapping(dep)
													}
												}}
											/>
										</div>
									)}
								</TableCell>
							</TableRow>
						)
					})}
				</TableBody>
			</Table>
		</TableScrollContainer>
	)
)

ResolveDependenciesTable.displayName = 'ResolveDependenciesTable'
