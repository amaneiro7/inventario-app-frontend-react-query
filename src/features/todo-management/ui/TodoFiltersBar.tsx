import { ShieldAlert } from 'lucide-react'
import {
	TODO_PRIORITIES,
	TODO_PRIORITY_LABELS,
	TODO_STATUS_LABELS,
	TODO_STATUSES,
	TODO_VISIBILITIES,
	TODO_VISIBILITY_LABELS
} from '@/entities/todo/domain/todo.types'
import { type SavedFilterValue } from '@/features/saved-filters/model/savedFiltersStorage'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { CompactInput } from '@/shared/ui/Input/CompactField'

interface TodoFiltersBarProps {
	search: string
	statusFilter: string
	visibilityFilter: string
	priorityFilter: string
	onSearchChange: (value: string) => void
	onStatusChange: (value: string) => void
	onVisibilityChange: (value: string) => void
	onPriorityChange: (value: string) => void
	savedFiltersQuery: Record<string, unknown>
	onApplySavedFilters: (filters: Record<string, SavedFilterValue>) => void
}

const STATUS_OPTIONS = TODO_STATUSES.filter(s => s !== 'eliminada').map(value => ({
	value,
	label: TODO_STATUS_LABELS[value]
}))

const VISIBILITY_OPTIONS = TODO_VISIBILITIES.map(value => ({
	value,
	label: TODO_VISIBILITY_LABELS[value]
}))

const PRIORITY_OPTIONS = TODO_PRIORITIES.map(value => ({
	value,
	label: TODO_PRIORITY_LABELS[value]
}))

export function TodoFiltersBar({
	search,
	statusFilter,
	visibilityFilter,
	priorityFilter,
	onSearchChange,
	onStatusChange,
	onVisibilityChange,
	onPriorityChange,
	savedFiltersQuery,
	onApplySavedFilters
}: TodoFiltersBarProps) {
	return (
		<DetailsBoxWrapper data-tour="todo-filters" className="gap-3">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<CompactInput
					id="todo-search-title"
					type="search"
					label="Buscar tarea"
					placeholder="Título de la tarea..."
					value={search}
					onChange={onSearchChange}
				/>

				<SoftwareSelectField
					id="todo-filter-status"
					label="Estado"
					value={statusFilter}
					allLabel="Todos"
					options={STATUS_OPTIONS}
					onValueChange={onStatusChange}
				/>

				<SoftwareSelectField
					id="todo-filter-visibility"
					label="Visibilidad"
					value={visibilityFilter}
					allLabel="Todas"
					options={VISIBILITY_OPTIONS}
					onValueChange={onVisibilityChange}
				/>

				<SoftwareSelectField
					id="todo-filter-priority"
					label="Prioridad"
					value={priorityFilter}
					allLabel="Todas"
					options={PRIORITY_OPTIONS}
					onValueChange={onPriorityChange}
				/>
			</div>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<button
					type="button"
					aria-pressed={search.trim() === '[Antivirus]'}
					onClick={() =>
						onSearchChange(search.trim() === '[Antivirus]' ? '' : '[Antivirus]')
					}
					className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
						search.trim() === '[Antivirus]'
							? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200'
							: 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
					}`}
				>
					<ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
					Solo alertas [Antivirus]
				</button>
			</div>
			<SavedFiltersBar
				scope="todos"
				routePath="/todos"
				query={savedFiltersQuery}
				onApply={onApplySavedFilters}
			/>
		</DetailsBoxWrapper>
	)
}
