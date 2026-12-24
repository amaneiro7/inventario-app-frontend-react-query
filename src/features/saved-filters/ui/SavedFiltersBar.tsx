import { memo, useMemo, useRef, useState } from 'react'
import { Bookmark, BookmarkPlus, Check, X } from 'lucide-react'
import Button from '@/shared/ui/Button'
import { cn } from '@/shared/lib/utils'
import {
	deleteSavedFilterView,
	extractActiveFilters,
	readSavedFilterViews,
	saveFilterView,
	type SavedFilterValue,
	type SavedFilterView
} from '../model/savedFiltersStorage'

interface SavedFiltersBarProps {
	scope: string
	routePath: string
	query: object
	onApply: (filters: Record<string, SavedFilterValue>) => void
}

/**
 * Barra compacta para guardar, aplicar con un clic y eliminar vistas de filtros frecuentes
 * persistidas en `localStorage`.
 */
export const SavedFiltersBar = memo(
	({ scope, routePath, query, onApply }: SavedFiltersBarProps) => {
		const [views, setViews] = useState<SavedFilterView[]>(() => readSavedFilterViews(scope))
		const [isNaming, setIsNaming] = useState(false)
		const [draftName, setDraftName] = useState('')
		const nameInputRef = useRef<HTMLInputElement>(null)

		const activeFilters = useMemo(() => extractActiveFilters(query), [query])
		const hasActiveFilters = Object.keys(activeFilters).length > 0

		const activeViewId = useMemo(() => {
			if (!hasActiveFilters) return null
			const activeKeys = Object.keys(activeFilters)
			return (
				views.find(view => {
					const viewKeys = Object.keys(view.filters)
					if (viewKeys.length !== activeKeys.length) return false
					return viewKeys.every(
						key => String(view.filters[key]) === String(activeFilters[key])
					)
				})?.id ?? null
			)
		}, [views, activeFilters, hasActiveFilters])

		const handleSaveSubmit = (event: React.FormEvent) => {
			event.preventDefault()
			const trimmed = draftName.trim()
			if (!trimmed) return
			const nextViews = saveFilterView({
				scope,
				routePath,
				name: trimmed,
				query
			})
			setViews(nextViews)
			setDraftName('')
			setIsNaming(false)
		}

		const handleDelete = (id: string) => {
			setViews(deleteSavedFilterView(scope, id))
		}

		return (
			<section
				data-tour="saved-filters"
				aria-label="Vistas de filtros guardadas"
				className="border-border/50 mt-2 flex min-h-10 flex-wrap items-center gap-2 border-t pt-2.5 text-xs"
			>
				<span className="text-muted-foreground inline-flex h-7 items-center gap-1 font-medium">
					<Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
					Vistas:
				</span>

				{views.map(view => {
					const isCurrent = view.id === activeViewId
					return (
						<div
							key={view.id}
							className={cn(
								'inline-flex h-7 items-center overflow-hidden rounded-full border transition-colors',
								isCurrent
									? 'border-azul bg-azul/10 text-azul dark:border-azul-400 dark:bg-azul-950/60 dark:text-azul-300'
									: 'border-border bg-background hover:bg-accent text-foreground'
							)}
						>
							<button
								type="button"
								onClick={() => onApply(view.filters)}
								className="cursor-pointer px-2.5 py-1 font-medium focus-visible:outline-none"
								title={`Aplicar vista "${view.name}"`}
							>
								{view.name}
							</button>
							<button
								type="button"
								onClick={() => handleDelete(view.id)}
								aria-label={`Eliminar vista ${view.name}`}
								className="text-muted-foreground hover:text-destructive cursor-pointer pr-2 pl-0.5 transition-colors focus-visible:outline-none"
							>
								<X className="h-3 w-3" aria-hidden="true" />
							</button>
						</div>
					)
				})}

				{hasActiveFilters ? (
					isNaming ? (
						<form onSubmit={handleSaveSubmit} className="inline-flex items-center gap-1.5">
							<input
								ref={nameInputRef}
								type="text"
								value={draftName}
								onChange={e => setDraftName(e.target.value)}
								placeholder="Nombre de vista..."
								aria-label="Nombre de la vista de filtros"
								maxLength={40}
								className="border-input bg-background text-foreground focus:ring-ring h-7 w-40 rounded-md border px-2 text-xs focus:ring-1 focus:outline-none"
							/>
							<button
								type="submit"
								aria-label="Confirmar guardado de vista"
								className="bg-azul hover:bg-azul/90 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-white"
							>
								<Check className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
							<button
								type="button"
								onClick={() => {
									setIsNaming(false)
									setDraftName('')
								}}
								aria-label="Cancelar guardado de vista"
								className="border-border hover:bg-accent inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border"
							>
								<X className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</form>
					) : (
						<Button
							type="button"
							color="blanco"
							size="content"
							buttonSize="small"
							className="h-7"
							text="Guardar vista"
							icon={<BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />}
							onClick={() => {
								setIsNaming(true)
								window.requestAnimationFrame(() => {
									nameInputRef.current?.focus()
								})
							}}
						/>
					)
				) : (
					views.length === 0 && (
						<span className="text-muted-foreground inline-flex h-7 items-center">
							Aplica algún filtro para guardar una vista rápida.
						</span>
					)
				)}
			</section>
		)
	}
)

SavedFiltersBar.displayName = 'SavedFiltersBar'
