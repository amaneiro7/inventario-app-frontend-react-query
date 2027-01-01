import { useMemo, useRef } from 'react'
import { Database, RotateCcw, Search, Trash2 } from 'lucide-react'
import {
	CACHE_CLEAR_CATALOG,
	CACHE_CLEAR_GROUP_ORDER,
	type CacheCatalogGroup,
	type CacheCatalogItem
} from '@/entities/admin/domain/cacheCatalog'
import { useClearCache } from '@/entities/admin/infra/hook/useClearCache'
import { cn } from '@/shared/lib/utils'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Input } from '@/shared/ui/Input/Input'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { PageTitle } from '@/shared/ui/PageTitle'

const SELECTABLE_ITEMS = CACHE_CLEAR_CATALOG.filter(item => item.key !== 'all')

function normalizeText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
}

export default function FormClearCache() {
	const confirmAllDialogRef = useRef<ModalRef>(null)
	const {
		isSubmitting,
		submitError,
		customPattern,
		searchQuery,
		setSearchQuery,
		selectedKeySet,
		selectedPatterns,
		toggleKey,
		toggleGroup,
		clearSelection,
		clearAllCache,
		clearSelectedPatterns,
		handleCustomPatternChange,
		clearCustomPattern
	} = useClearCache()

	const groupedCatalog = useMemo(() => {
		const normalizedSearch = normalizeText(searchQuery)
		const filtered = SELECTABLE_ITEMS.filter(item => {
			if (!normalizedSearch) return true
			return normalizeText(`${item.label} ${item.pattern} ${item.group}`).includes(
				normalizedSearch
			)
		})

		const byGroup = new Map<CacheCatalogGroup, CacheCatalogItem[]>()
		for (const item of filtered) {
			const list = byGroup.get(item.group)
			if (list) list.push(item)
			else byGroup.set(item.group, [item])
		}

		return CACHE_CLEAR_GROUP_ORDER.filter(group => byGroup.has(group)).map(group => ({
			group,
			items: byGroup.get(group) ?? []
		}))
	}, [searchQuery])

	const handleConfirmClearAll = async () => {
		confirmAllDialogRef.current?.handleClose()
		await clearAllCache()
	}

	return (
		<div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
			<PageTitle
				title="Limpieza de Caché"
				optionalText="Invalida claves específicas por módulo o limpia toda la caché del servidor."
			/>

			{submitError && (
				<Alert variant="destructive">
					<AlertDescription>{submitError}</AlertDescription>
				</Alert>
			)}

			<DetailsBoxWrapper className="border-destructive/30 bg-destructive/5 flex-col gap-3 md:flex-row md:items-center md:justify-between">
				<div className="flex min-w-0 items-start gap-3">
					<div className="bg-destructive/15 text-destructive flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
						<Database className="h-5 w-5" aria-hidden="true" />
					</div>
					<div className="min-w-0">
						<h2 className="text-foreground text-sm font-semibold">
							Limpieza global de caché
						</h2>
						<p className="text-muted-foreground text-xs">
							Elimina todas las entradas almacenadas en caché (
							<code className="font-mono">*</code>). Útil tras cambios masivos o
							actualizaciones de permisos.
						</p>
					</div>
				</div>
				<Button
					type="button"
					color="red"
					size="content"
					buttonSize="medium"
					className="shrink-0 self-start whitespace-nowrap md:self-auto"
					text={isSubmitting ? 'Limpiando...' : 'Limpiar toda la caché'}
					disabled={isSubmitting}
					onClick={() => confirmAllDialogRef.current?.handleOpen()}
					icon={
						isSubmitting ? (
							<CircleSpinningIcon width={16} />
						) : (
							<Trash2 className="h-4 w-4 shrink-0" aria-hidden />
						)
					}
				/>
			</DetailsBoxWrapper>

			<DetailsBoxWrapper className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="text-foreground text-sm font-semibold">
							Limpieza selectiva por módulos
						</h2>
						<p className="text-muted-foreground text-xs">
							Marca uno o varios módulos y limpia todos sus patrones en una sola
							solicitud.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{selectedPatterns.length > 0 && (
							<button
								type="button"
								onClick={clearSelection}
								className="text-azul dark:text-azul-300 inline-flex cursor-pointer items-center gap-1 text-xs font-medium hover:underline"
							>
								<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
								Quitar selección
							</button>
						)}
						<Button
							type="button"
							color="blue"
							size="content"
							buttonSize="medium"
							className="shrink-0 whitespace-nowrap"
							text={
								selectedPatterns.length > 0
									? `Limpiar seleccionados (${selectedPatterns.length})`
									: 'Limpiar seleccionados'
							}
							disabled={selectedPatterns.length === 0 || isSubmitting}
							onClick={() => {
								void clearSelectedPatterns()
							}}
							icon={
								isSubmitting ? (
									<CircleSpinningIcon width={16} />
								) : (
									<Trash2 className="h-4 w-4" aria-hidden />
								)
							}
						/>
					</div>
				</div>

				<div className="w-full sm:max-w-sm">
					<Input
						id="cache-catalog-search"
						name="cacheSearch"
						type="search"
						label="Buscar módulo o patrón"
						placeholder="Ej. devices, permisos, software..."
						value={searchQuery}
						leftIcon={
							<Search className="text-muted-foreground h-4 w-4" aria-hidden="true" />
						}
						onChange={event => setSearchQuery(event.target.value)}
					/>
				</div>

				{groupedCatalog.length === 0 ? (
					<div className="border-border bg-muted/20 text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center text-xs">
						No se encontraron módulos para "{searchQuery}".
					</div>
				) : (
					<div className="space-y-4">
						{groupedCatalog.map(({ group, items }) => {
							const selectedInGroup = items.filter(item =>
								selectedKeySet.has(item.key)
							).length
							const allInGroupSelected =
								items.length > 0 && selectedInGroup === items.length

							return (
								<section key={group} className="space-y-2">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div className="flex items-center gap-2">
											<h3 className="text-foreground text-xs font-bold tracking-wider uppercase">
												{group}
											</h3>
											<Badge
												variant={
													selectedInGroup > 0 ? 'info-soft' : 'neutral'
												}
												size="sm"
											>
												{selectedInGroup}/{items.length}
											</Badge>
										</div>
										<button
											type="button"
											onClick={() => toggleGroup(items)}
											className="text-azul dark:text-azul-300 cursor-pointer text-xs font-medium hover:underline"
										>
											{allInGroupSelected
												? 'Quitar grupo'
												: 'Seleccionar grupo'}
										</button>
									</div>

									<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
										{items.map(item => {
											const checked = selectedKeySet.has(item.key)
											const checkboxId = `cache-opt-${item.key}`
											return (
												<label
													key={item.key}
													htmlFor={checkboxId}
													aria-label={item.label}
													className={cn(
														'border-border flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors',
														checked
															? 'border-azul/60 bg-azul/5 dark:bg-azul-400/10'
															: 'bg-background hover:bg-muted/40'
													)}
												>
													<input
														id={checkboxId}
														type="checkbox"
														checked={checked}
														onChange={() => toggleKey(item.key)}
														className="accent-azul mt-0.5 h-4 w-4 shrink-0 rounded"
													/>
													<span className="block min-w-0 flex-1 space-y-0.5">
														<span className="text-foreground block font-medium">
															{item.label}
														</span>
														<span className="text-muted-foreground block font-mono text-[11px]">
															{item.pattern}
														</span>
													</span>
												</label>
											)
										})}
									</div>
								</section>
							)
						})}
					</div>
				)}
			</DetailsBoxWrapper>

			<details className="border-border bg-card rounded-2xl border p-4 shadow-xs">
				<summary className="text-foreground cursor-pointer text-sm font-semibold">
					Patrón personalizado (avanzado)
				</summary>
				<form
					onSubmit={event => {
						void clearCustomPattern(event)
					}}
					className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
				>
					<div className="flex-1">
						<Input
							id="admin-pattern"
							value={customPattern}
							name="pattern"
							label="Patrón Redis manual"
							placeholder="Ej. devices:* o knowledgeBase:dashboard"
							isLoading={isSubmitting}
							onChange={handleCustomPatternChange}
							transform
						/>
					</div>
					<Button
						type="submit"
						color="orange"
						size="content"
						buttonSize="medium"
						text={isSubmitting ? 'Limpiando...' : 'Limpiar patrón'}
						disabled={!customPattern.trim() || isSubmitting}
					/>
				</form>
			</details>

			<Dialog
				ref={confirmAllDialogRef}
				ariaLabel="Confirmar limpieza global de caché"
				size="sm"
			>
				<ConfirmationModal
					title="Limpiar toda la caché"
					description="¿Seguro que deseas invalidar todas las claves en caché del servidor (*)? Las próximas consultas volverán a leer desde la base de datos."
					confirmText="Sí, limpiar todo"
					cancelText="Cancelar"
					isLoading={isSubmitting}
					onCancel={() => confirmAllDialogRef.current?.handleClose()}
					onConfirm={() => {
						void handleConfirmClearAll()
					}}
				/>
			</Dialog>
		</div>
	)
}
