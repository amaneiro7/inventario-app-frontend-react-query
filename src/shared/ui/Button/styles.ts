export const Size = {
	full: 'w-full',
	content: 'w-max'
} as const

export const ButtonSize = {
	small: 'min-h-6 h-6 py-1 px-2 text-xs',
	medium: 'min-h-8 h-8 py-2 px-2 text-sm',
	large: 'min-h-11 h-11 py-2 px-4 text-base'
} as const

export const Color = {
	orange: 'border-naranja/90 text-white bg-naranja hover:bg-naranja-700 disabled:bg-naranja-700 active:bg-naranja-800',
	green: 'border-verde text-white bg-verde hover:bg-verde-800 disabled:bg-verde-800 active:bg-verde-900',
	gray: 'text-foreground border-border bg-secondary hover:bg-accent active:bg-muted dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
	red: 'border-rojo text-white bg-rojo hover:bg-rojo-700 disabled:bg-rojo-500 active:bg-rojo-800',
	blue: 'border-azul-800 text-white bg-azul-800 hover:bg-azul-700 disabled:bg-azul-700 active:bg-azul-950 dark:border-azul-600 dark:bg-azul-700 dark:hover:bg-azul-600',
	blanco: 'text-azul border-azul-200 bg-card hover:bg-azul hover:text-white hover:border-azul disabled:opacity-60 dark:border-slate-700 dark:text-azul-300 dark:hover:bg-azul-700 dark:hover:text-white dark:hover:border-azul-700',
	blancoRed: 'text-rojo-600 border-border bg-card hover:bg-rojo-50 hover:text-rojo-700 disabled:opacity-50 dark:text-rojo-400 dark:hover:bg-rojo-950/50',
	primary: 'border-azul-800 bg-azul-800 text-white hover:bg-azul-700 active:bg-azul-900 dark:border-azul-600 dark:bg-azul-700 dark:hover:bg-azul-600',
	secondary: 'border-azul-200 bg-azul-50 text-azul-950 hover:bg-azul-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
	outline: 'border-border bg-card text-foreground hover:bg-accent',
	ghost: 'border-transparent bg-transparent text-foreground shadow-none hover:bg-accent',
	danger: 'border-rojo bg-rojo text-white hover:bg-rojo-700 active:bg-rojo-800',
	accent: 'border-naranja bg-naranja text-white hover:bg-naranja-700 active:bg-naranja-800'
} as const
