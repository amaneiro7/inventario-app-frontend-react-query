import { type RefObject } from 'react'
import {
	ArrowRight,
	Bookmark,
	Clock,
	Compass,
	Laptop,
	Monitor,
	Moon,
	PlusCircle,
	Sun,
	Ticket,
	User
} from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import {
	type PaletteEntry,
	type PaletteSectionGroup,
	SECTION_LABELS
} from '../model/buildPaletteEntries'

interface CommandPaletteResultsListProps {
	entries: PaletteEntry[]
	groupedSections: PaletteSectionGroup[]
	clampedIndex: number
	activeItemRef: RefObject<HTMLButtonElement | null>
	isSearchingLive: boolean
	trimmedQuery: string
	onHoverEntry: (index: number, entry: PaletteEntry) => void
	onSelectEntry: (entry: PaletteEntry) => void
}

function renderEntryIcon(entry: PaletteEntry) {
	switch (entry.group) {
		case 'recent':
			return (
				<Clock
					className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
					aria-hidden="true"
				/>
			)
		case 'savedView':
			return <Bookmark className="text-naranja h-4 w-4 shrink-0" aria-hidden="true" />
		case 'quickAction':
			return <PlusCircle className="text-naranja h-4 w-4 shrink-0" aria-hidden="true" />
		case 'ticket':
			return (
				<Ticket
					className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
					aria-hidden="true"
				/>
			)
		case 'device':
			return (
				<Laptop
					className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
					aria-hidden="true"
				/>
			)
		case 'employee':
			return <User className="text-naranja h-4 w-4 shrink-0" aria-hidden="true" />
		case 'theme':
			if (entry.preference === 'dark') {
				return <Moon className="text-azul-500 h-4 w-4 shrink-0" aria-hidden="true" />
			}
			if (entry.preference === 'light') {
				return <Sun className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
			}
			return (
				<Monitor
					className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
					aria-hidden="true"
				/>
			)
		case 'route':
		default:
			return (
				<Compass
					className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
					aria-hidden="true"
				/>
			)
	}
}

export function CommandPaletteResultsList({
	entries,
	groupedSections,
	clampedIndex,
	activeItemRef,
	isSearchingLive,
	trimmedQuery,
	onHoverEntry,
	onSelectEntry
}: CommandPaletteResultsListProps) {
	return (
		<div className="flex-1 overflow-y-auto p-2">
			{entries.length === 0 ? (
				<div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
					{isSearchingLive
						? 'Buscando coincidencias...'
						: `No se encontraron resultados para "${trimmedQuery}".`}
				</div>
			) : (
				<div className="space-y-3">
					{groupedSections.map(section => (
						<section key={section.group} aria-label={SECTION_LABELS[section.group]}>
							<p className="px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
								{SECTION_LABELS[section.group]}
							</p>
							<ul className="space-y-0.5">
								{section.items.map(({ entry, index }) => {
									const isActive = index === clampedIndex
									return (
										<li key={entry.key}>
											<button
												ref={isActive ? activeItemRef : undefined}
												type="button"
												onMouseEnter={() => onHoverEntry(index, entry)}
												onClick={() => onSelectEntry(entry)}
												className={cn(
													'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
													isActive
														? 'bg-azul/10 text-azul dark:bg-azul-900/50 dark:text-azul-200'
														: 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
												)}
											>
												<div className="flex min-w-0 flex-1 items-center gap-2.5">
													{renderEntryIcon(entry)}
													<div className="min-w-0 flex-1">
														<p className="truncate text-xs font-semibold">
															{entry.title}
														</p>
														<p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
															{entry.subtitle}
														</p>
													</div>
												</div>
												<div className="flex shrink-0 items-center gap-2">
													<span
														className={cn(
															'hidden rounded px-2 py-0.5 text-[10px] font-medium sm:inline-block',
															entry.group === 'theme' &&
																entry.badge === 'Activo'
																? 'bg-naranja/15 text-naranja dark:bg-naranja/20'
																: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
														)}
													>
														{entry.badge}
													</span>
													<ArrowRight
														className={cn(
															'h-3.5 w-3.5 transition-opacity',
															isActive
																? 'text-azul dark:text-azul-300 opacity-100'
																: 'opacity-0'
														)}
														aria-hidden="true"
													/>
												</div>
											</button>
										</li>
									)
								})}
							</ul>
						</section>
					))}
				</div>
			)}
		</div>
	)
}
