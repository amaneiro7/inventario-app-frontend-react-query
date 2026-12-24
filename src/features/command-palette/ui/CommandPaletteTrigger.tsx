import { lazy, Suspense, useEffect, useState } from 'react'
import { Search } from 'lucide-react'

const CommandPaletteModal = lazy(() =>
	import('./CommandPaletteModal').then(m => ({ default: m.CommandPaletteModal }))
)

export function CommandPaletteTrigger() {
	const [isOpen, setIsOpen] = useState(false)

	useEffect(() => {
		const handleGlobalShortcut = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
				event.preventDefault()
				setIsOpen(prev => !prev)
			}
		}

		window.addEventListener('keydown', handleGlobalShortcut)
		return () => window.removeEventListener('keydown', handleGlobalShortcut)
	}, [])

	return (
		<>
			<button
				type="button"
				data-tour="command-palette"
				onClick={() => setIsOpen(true)}
				aria-label="Abrir buscador rápido (Ctrl + K)"
				title="Búsqueda rápida y navegación (Ctrl + K)"
				className="border-border bg-muted/70 text-foreground hover:bg-muted inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
			>
				<Search className="h-4 w-4 shrink-0" aria-hidden="true" />
				<span className="text-muted-foreground hidden md:inline dark:text-white/90">
					Ir a módulo, serial o usuario...
				</span>
				<kbd className="border-border bg-background text-muted-foreground hidden rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold sm:inline-flex dark:border-white/30 dark:bg-white/15 dark:text-white">
					Ctrl K
				</kbd>
			</button>

			{isOpen && (
				<Suspense fallback={null}>
					<CommandPaletteModal onClose={() => setIsOpen(false)} />
				</Suspense>
			)}
		</>
	)
}
