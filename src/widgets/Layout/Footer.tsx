import { memo } from 'react'
import { version } from '../../../package.json'

const CURRENT_YEAR = new Date().getFullYear()

export const Footer = memo(() => {
	return (
		<footer className="border-border bg-card text-muted-foreground w-full border-t px-4 py-2.5 text-xs">
			<div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 text-center sm:flex-row sm:text-left">
				<p>
					Hecho por <span className="text-foreground font-medium">Andres Maneiro</span>
					<span className="mx-1.5" aria-hidden="true">
						·
					</span>
					<a
						href="mailto:amaneiro7@gmail.com"
						className="text-azul dark:text-azul-300 hover:underline"
					>
						amaneiro7@gmail.com
					</a>
				</p>
				<p className="flex items-center gap-2">
					<span>Copyright © InventarioAPP 2024–{CURRENT_YEAR}</span>
					<span
						className="border-border bg-muted text-muted-foreground rounded border px-1.5 py-0.5 font-mono text-[10px]"
						aria-label={`Versión ${version}`}
					>
						v{version}
					</span>
				</p>
			</div>
		</footer>
	)
})

Footer.displayName = 'Footer'
