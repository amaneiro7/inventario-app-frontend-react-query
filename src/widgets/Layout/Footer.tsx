import { memo } from 'react'
import Typography from '../../shared/ui/Typography'

const CURRENT_YEAR = new Date().getFullYear()

export const Footer = memo(() => {
	return (
		<footer className="flex h-auto min-h-8 w-full items-center justify-center bg-slate-700 p-2 text-center dark:border-t dark:border-slate-800 dark:bg-slate-950">
			<Typography color="white" variant="p" option="small" align="center">
				Hecho por Andres Maneiro, amaneiro7@gmail.com
				<br className="sm:hidden" />
				{` - Copyright © InventarioAPP 2024-${CURRENT_YEAR}.`}
			</Typography>
			<span aria-hidden className="bg-gris h-0 w-0 rounded-full" />
			<span aria-hidden className="bg-amarillo h-0 w-0 rounded-full" />
		</footer>
	)
})
