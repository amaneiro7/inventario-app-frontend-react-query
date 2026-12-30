import { memo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { type PermissionDto } from '@/entities/accessControl/permission/domain/dto/Permission.dto'
import {
	PERMISSION_LEVEL_LABELS,
	type PermissionLevel
} from '@/shared/config/permissionMetadata'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'
import { Input } from '@/shared/ui/Input/Input'
import { usePermissionTransferList } from '../model/usePermissionTransferList'

interface PermissionTransferListProps {
	value?: PermissionDto['id'][]
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	isLoading?: boolean
	onAddPermission: (name: 'addPermission', value: string) => void
	onRemovePermission: (name: 'removePermission', value: string) => void
}

const LEVEL_FILTER_OPTIONS: Array<{ value: 'all' | PermissionLevel; label: string }> = [
	{ value: 'all', label: 'Todos' },
	{ value: 'read', label: PERMISSION_LEVEL_LABELS.read },
	{ value: 'write', label: PERMISSION_LEVEL_LABELS.write },
	{ value: 'sensitive', label: 'Sensibles / Admin' }
]

/**
 * Selector visual de permisos agrupado por módulo en español, con buscador por
 * nombre/descripción/clave, filtros por tipo de acción y botones rápidos por módulo.
 */
export const PermissionTransferList = memo(
	({
		value: permissions = [],
		error = '',
		disabled = false,
		readonly = false,
		isLoading = false,
		onAddPermission,
		onRemovePermission
	}: PermissionTransferListProps) => {
		const isLocked = disabled || readonly
		const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({})

		const {
			loading,
			searchQuery,
			setSearchQuery,
			levelFilter,
			setLevelFilter,
			onlySelected,
			setOnlySelected,
			selectedSet,
			totalCount,
			selectedCount,
			moduleGroups,
			togglePermission,
			selectModuleAll,
			selectModuleReadOnly,
			clearModule
		} = usePermissionTransferList({
			permissions,
			onAddPermission,
			onRemovePermission
		})

		const isFiltering =
			searchQuery.trim().length > 0 || levelFilter !== 'all' || onlySelected

		const isModuleOpen = (moduleLabel: string, selectedInModule: number) => {
			if (isFiltering) return true
			if (moduleLabel in expandedModules) return expandedModules[moduleLabel]
			return selectedInModule > 0
		}

		const toggleModule = (moduleLabel: string, currentlyOpen: boolean) => {
			setExpandedModules(prev => ({ ...prev, [moduleLabel]: !currentlyOpen }))
		}

		return (
			<div className="border-border bg-card space-y-3 rounded-xl border p-4 shadow-xs">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h3 className="text-foreground text-sm font-semibold">
							Permisos del grupo
						</h3>
						<p className="text-muted-foreground text-xs">
							Selecciona por módulo con etiquetas legibles o busca por acción o clave
							técnica.
						</p>
					</div>
					<Badge variant={selectedCount > 0 ? 'info-soft' : 'neutral'} size="sm">
						{selectedCount} de {totalCount || '…'} seleccionados
					</Badge>
				</div>

				<div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
					<div className="w-full lg:max-w-sm">
						<Input
							id="permission-selector-search"
							name="permissionSearch"
							type="search"
							label="Buscar permiso"
							placeholder="Ej. equipos, crear, eliminar, devices:read-list..."
							value={searchQuery}
							leftIcon={
								<Search
									className="text-muted-foreground h-4 w-4"
									aria-hidden="true"
								/>
							}
							onChange={event => setSearchQuery(event.target.value)}
						/>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<fieldset
							aria-label="Filtrar permisos por nivel"
							className="border-border bg-muted/40 inline-flex flex-wrap gap-1 rounded-lg border p-1"
						>
							{LEVEL_FILTER_OPTIONS.map(opt => {
								const isActive = levelFilter === opt.value
								return (
									<button
										key={opt.value}
										type="button"
										aria-pressed={isActive}
										onClick={() => setLevelFilter(opt.value)}
										className={cn(
											'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
											isActive
												? 'bg-azul text-white shadow-xs'
												: 'text-muted-foreground hover:text-foreground'
										)}
									>
										{opt.label}
									</button>
								)
							})}
						</fieldset>

						<label className="text-foreground inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium">
							<input
								type="checkbox"
								checked={onlySelected}
								onChange={event => setOnlySelected(event.target.checked)}
								className="accent-azul h-3.5 w-3.5 rounded"
							/>
							Solo seleccionados
						</label>
					</div>
				</div>

				{error && (
					<p role="alert" className="text-destructive text-xs font-medium">
						{error}
					</p>
				)}

				{loading || isLoading ? (
					<div className="space-y-2 py-4">
						<div className="bg-muted h-12 animate-pulse rounded-lg" />
						<div className="bg-muted h-12 animate-pulse rounded-lg" />
						<div className="bg-muted h-12 animate-pulse rounded-lg" />
					</div>
				) : moduleGroups.length === 0 ? (
					<div className="border-border bg-muted/20 text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center text-xs">
						No se encontraron permisos con los filtros actuales.
					</div>
				) : (
					<div className="max-h-[34rem] space-y-2 overflow-y-auto pr-1">
						{moduleGroups.map(group => {
							const open = isModuleOpen(group.moduleLabel, group.selectedCount)
							const hasReadItems = group.items.some(
								item => item.meta.level === 'read'
							)
							return (
								<section
									key={group.moduleLabel}
									className="border-border bg-background overflow-hidden rounded-lg border"
								>
									<div className="bg-muted/35 flex flex-wrap items-center justify-between gap-2 px-3 py-2">
										<button
											type="button"
											aria-expanded={open}
											onClick={() => toggleModule(group.moduleLabel, open)}
											className="text-foreground flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs font-semibold"
										>
											<ChevronDown
												aria-hidden="true"
												className={cn(
													'text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-150',
													open && 'rotate-180'
												)}
											/>
											<span className="truncate">{group.moduleLabel}</span>
											<Badge
												variant={
													group.selectedCount > 0
														? 'info-soft'
														: 'neutral'
												}
												size="sm"
											>
												{group.selectedCount}/{group.totalCount}
											</Badge>
										</button>

										{!isLocked && (
											<div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[11px]">
												<button
													type="button"
													onClick={() => selectModuleAll(group.items)}
													className="text-azul dark:text-azul-300 hover:bg-muted cursor-pointer rounded px-1.5 py-0.5 font-medium"
												>
													Todos
												</button>
												{hasReadItems && (
													<button
														type="button"
														onClick={() =>
															selectModuleReadOnly(group.items)
														}
														className="text-azul dark:text-azul-300 hover:bg-muted cursor-pointer rounded px-1.5 py-0.5 font-medium"
													>
														Solo lectura
													</button>
												)}
												{group.selectedCount > 0 && (
													<button
														type="button"
														onClick={() => clearModule(group.items)}
														className="text-muted-foreground hover:bg-muted hover:text-destructive cursor-pointer rounded px-1.5 py-0.5 font-medium"
													>
														Ninguno
													</button>
												)}
											</div>
										)}
									</div>

									{open && (
										<div className="border-border grid grid-cols-1 gap-2 border-t p-3 md:grid-cols-2">
											{group.items.map(({ dto, meta }) => {
												const checked = selectedSet.has(dto.id)
												const checkboxId = `permission-opt-${dto.id}`
												return (
													<label
														key={dto.id}
														htmlFor={checkboxId}
														aria-label={meta.humanLabel}
														className={cn(
															'border-border flex items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors',
															isLocked
																? 'cursor-default opacity-80'
																: 'hover:bg-muted/40 cursor-pointer',
															checked &&
																'border-azul/50 bg-azul/5 dark:bg-azul-400/10'
														)}
													>
														<input
															id={checkboxId}
															type="checkbox"
															checked={checked}
															disabled={isLocked}
															onChange={() =>
																togglePermission(dto.id)
															}
															className="accent-azul mt-0.5 h-4 w-4 shrink-0 rounded"
														/>
														<span className="block min-w-0 flex-1 space-y-1">
															<span className="flex flex-wrap items-center gap-1.5">
																<span className="text-foreground font-semibold">
																	{meta.actionLabel}
																</span>
																<Badge
																	variant={meta.badgeVariant}
																	size="sm"
																>
																	{meta.levelLabel}
																</Badge>
															</span>
															<span className="text-muted-foreground block text-[11px] leading-snug">
																{dto.description || meta.hint}
															</span>
															<span className="text-muted-foreground/75 block font-mono text-[10px]">
																{dto.name}
															</span>
														</span>
													</label>
												)
											})}
										</div>
									)}
								</section>
							)
						})}
					</div>
				)}
			</div>
		)
	}
)

PermissionTransferList.displayName = 'PermissionTransferList'
