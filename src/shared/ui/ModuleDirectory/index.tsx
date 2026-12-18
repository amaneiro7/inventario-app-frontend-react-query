import { useId, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AlertTriangle, Search, X } from 'lucide-react'
import { LinkCard, type LinkCardAccent } from '@/shared/ui/LinkCard'
import { type IconName } from '@/shared/ui/icon/Icon'
import { type RouterMetadata } from '@/app/layouts/types/metaData'

const SEARCH_THRESHOLD = 6

const normalizeText = (value: string) =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()

const formatDescription = (raw: string) => {
	const firstSentence = raw.split('.')[0]?.trim() ?? ''
	if (!firstSentence) return ''
	return firstSentence.endsWith('.') ? firstSentence : `${firstSentence}.`
}

interface ModuleDirectoryItem {
	title: string
	description: string
	iconName: IconName
	to: string
}

interface ModuleDirectoryProps {
	accent: LinkCardAccent
	emptyMessage: string
	searchPlaceholder?: string
}

export function ModuleDirectory({
	accent,
	emptyMessage,
	searchPlaceholder = 'Buscar módulo...'
}: ModuleDirectoryProps) {
	const outletContext = useOutletContext<RouterMetadata[]>()
	const [query, setQuery] = useState('')
	const searchInputId = useId()

	const items = useMemo<ModuleDirectoryItem[]>(
		() =>
			(outletContext ?? []).map(metadata => ({
				title: metadata.title.split(' | ')[0]?.trim() || metadata.title,
				description: formatDescription(metadata.description ?? ''),
				iconName: metadata.iconName ?? 'box',
				to: metadata.pathSegment ?? ''
			})),
		[outletContext]
	)

	const showSearch = items.length > SEARCH_THRESHOLD

	const filteredItems = useMemo(() => {
		const trimmed = normalizeText(query.trim())
		if (!trimmed) return items
		return items.filter(
			item =>
				normalizeText(item.title).includes(trimmed) ||
				normalizeText(item.description).includes(trimmed)
		)
	}, [items, query])

	if (items.length === 0) {
		return (
			<section className="flex flex-col items-center justify-center gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-10 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
				<AlertTriangle
					className="h-7 w-7 text-amber-600 dark:text-amber-400"
					aria-hidden="true"
				/>
				<p className="text-sm font-medium text-amber-900 dark:text-amber-200">
					{emptyMessage}
				</p>
			</section>
		)
	}

	const countLabel = query.trim()
		? `${filteredItems.length} de ${items.length} módulos`
		: `${items.length} ${items.length === 1 ? 'módulo disponible' : 'módulos disponibles'}`

	return (
		<section className="space-y-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-muted-foreground text-sm font-medium">{countLabel}</p>

				{showSearch && (
					<div className="relative w-full sm:w-72">
						<label htmlFor={searchInputId} className="sr-only">
							{searchPlaceholder}
						</label>
						<Search
							className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
							aria-hidden="true"
						/>
						<input
							id={searchInputId}
							type="search"
							value={query}
							onChange={event => setQuery(event.target.value)}
							placeholder={searchPlaceholder}
							className="border-input bg-card text-foreground placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-lg border pr-8 pl-9 text-sm shadow-2xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
						/>
						{query && (
							<button
								type="button"
								onClick={() => setQuery('')}
								aria-label="Limpiar búsqueda"
								className="text-muted-foreground hover:bg-accent hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 transition-colors"
							>
								<X className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						)}
					</div>
				)}
			</div>

			{filteredItems.length === 0 ? (
				<div className="border-border bg-card flex flex-col items-center justify-center gap-3 rounded-xl border p-10 text-center">
					<p className="text-muted-foreground text-sm">
						No se encontraron módulos que coincidan con &ldquo;{query.trim()}&rdquo;.
					</p>
					<button
						type="button"
						onClick={() => setQuery('')}
						className="border-border bg-background text-foreground hover:bg-accent cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
					>
						Limpiar búsqueda
					</button>
				</div>
			) : (
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{filteredItems.map(item => (
						<LinkCard key={item.to || item.title} accent={accent} {...item} />
					))}
				</div>
			)}
		</section>
	)
}
