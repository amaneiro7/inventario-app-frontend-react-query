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
				onClick={() => setIsOpen(true)}
				aria-label="Abrir buscador rápido (Ctrl + K)"
				title="Búsqueda rápida y navegación (Ctrl + K)"
				className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs text-white transition-colors hover:bg-white/20"
			>
				<Search className="h-4 w-4 shrink-0" aria-hidden="true" />
				<span className="hidden text-white/90 md:inline">
					Ir a módulo, serial o usuario...
				</span>
				<kbd className="hidden rounded border border-white/30 bg-white/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-white sm:inline-flex">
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
